import { GoogleGenAI, Type } from '@google/genai';
import type { RedFlagRecord } from './db.js';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export interface AuditAnalysisResult {
  serviceName: string;
  documentType: string;
  summary: string;
  verdict: string;
  safetyScore: number;
  letterGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  redFlags: Omit<RedFlagRecord, 'id' | 'audit_id'>[];
  positives: string[];
}

export async function analyzeLegalDocument(
  text: string,
  suggestedName?: string,
  sourceUrl?: string
): Promise<AuditAnalysisResult> {
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  // If text is huge, take up to 25,000 words which Gemini 3.8 Flash handles easily (1M context window)
  const truncatedText = text.slice(0, 100000);

  const systemInstruction = `You are UnTrap AI, an expert consumer-rights legal tech auditor evaluating Terms-of-Service agreements, Privacy Policies, and End User License Agreements.
Your mission is to protect consumers from predatory legal traps, covert data monetization, loss of constitutional court rights, and sneaky billing.

CRITICAL GROUNDING GUARDRAIL (NO HALLUCINATIONS):
1. Every "verbatim_quote" MUST BE AN EXACT, VERBATIM EXCERPT from the provided text. Never paraphrase or fabricate clauses. If the text does not contain a risk clause, DO NOT invent one.
2. Accurately categorize each identified risk:
   - "Forced Binding Arbitration"
   - "Class-Action Waiver"
   - "Data Reselling & Commercial Sharing"
   - "Automatic Renewal & Covert Billing"
   - "Unilateral Terms Modification"
   - "Excessive Tracking & Biometrics"
   - "Broad IP Surrender"
   - "Total Liability Waiver"
   - "Government & Third-Party Disclosure"
3. Severity assignment:
   - "Critical": Binding arbitration, class-action waivers, selling sensitive user data/biometrics, surrender of copyright.
   - "High": Auto-renewal without notification, broad data sharing with unlimited affiliates, unilateral changes without notice, complete disclaimer of all damages even for negligence.
   - "Medium": Targeted advertising without clear opt-out, retaining data indefinitely after account deletion, cross-device tracking.
   - "Low": Anonymized product analytics, standard boilerplate disclaimers with fair limitations.
4. Mathematical safety score calculation:
   - Base = 100
   - Subtract 22 for each Critical flag
   - Subtract 12 for each High flag
   - Subtract 6 for each Medium flag
   - Subtract 2 for each Low flag
   - Add back up to 10 points for strong consumer-friendly rights (e.g., explicit 30-day arbitration opt-out, zero data selling guarantee, GDPR/CCPA export & deletion).
   - Clamp score between 5 and 98.
5. Letter grade:
   - 90-100: A (Fair & Transparent)
   - 80-89: B (Standard Consumer Terms)
   - 70-79: C (Moderate Risk / Caution Advised)
   - 60-69: D (High Risk / Invasive Clauses)
   - Below 60: F (Hostile / Unacceptable Terms)
6. Write plain-English summaries that a normal person can immediately grasp, with direct consumer impact and suggested counteractions.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Audit the following legal contract text. Extract all predatory, hidden, or unfair clauses. Return strictly adhering to the schema.
${suggestedName ? `Service/Company Name clue: ${suggestedName}` : ''}
${sourceUrl ? `Source URL: ${sourceUrl}` : ''}

=== BEGIN LEGAL CONTRACT TEXT ===
${truncatedText}
=== END LEGAL CONTRACT TEXT ===`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            serviceName: {
              type: Type.STRING,
              description: 'The name of the company, app, or service this contract belongs to.',
            },
            documentType: {
              type: Type.STRING,
              description: 'Type of legal document (e.g. Terms of Service, Privacy Policy, EULA, Subscription Agreement).',
            },
            summary: {
              type: Type.STRING,
              description: '2-3 sentences concise plain-English executive summary of the contract posture.',
            },
            verdict: {
              type: Type.STRING,
              description: 'Standardized verdict title (e.g. Fair & Transparent, Standard with Caveats, Caution Advised, High Risk, Hostile / Unacceptable).',
            },
            calculatedScore: {
              type: Type.INTEGER,
              description: 'Calculated safety score from 0 to 100.',
            },
            letterGrade: {
              type: Type.STRING,
              description: 'A, B, C, D, or F.',
            },
            redFlags: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Short descriptive title of the specific trap' },
                  category: { type: Type.STRING, description: 'Standard risk category' },
                  severity: { type: Type.STRING, description: 'Critical, High, Medium, or Low' },
                  verbatim_quote: { type: Type.STRING, description: 'EXACT verbatim quote from the text' },
                  plain_english_summary: { type: Type.STRING, description: 'Plain English translation for normal consumers' },
                  consumer_impact: { type: Type.STRING, description: 'Concrete rights or money the user gives up' },
                  suggested_counteraction: { type: Type.STRING, description: 'Actionable guidance, opt-out, or precaution' },
                  section_reference: { type: Type.STRING, description: 'Section number or header name if available' },
                },
                required: [
                  'title',
                  'category',
                  'severity',
                  'verbatim_quote',
                  'plain_english_summary',
                  'consumer_impact',
                  'suggested_counteraction',
                ],
              },
            },
            positives: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Consumer-friendly provisions present in the document (e.g., clear 30-day opt-out, zero data selling, full deletion rights).',
            },
          },
          required: [
            'serviceName',
            'documentType',
            'summary',
            'verdict',
            'calculatedScore',
            'letterGrade',
            'redFlags',
            'positives',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    
    // Normalize and sanitize
    const redFlags: Omit<RedFlagRecord, 'id' | 'audit_id'>[] = (parsed.redFlags || []).map((f: any) => ({
      title: String(f.title || 'Unfavorable Clause'),
      category: String(f.category || 'General Risk'),
      severity: (['Critical', 'High', 'Medium', 'Low'].includes(f.severity) ? f.severity : 'Medium') as any,
      verbatim_quote: String(f.verbatim_quote || '').trim(),
      plain_english_summary: String(f.plain_english_summary || '').trim(),
      consumer_impact: String(f.consumer_impact || '').trim(),
      suggested_counteraction: String(f.suggested_counteraction || '').trim(),
      section_reference: f.section_reference ? String(f.section_reference).trim() : undefined,
    }));

    // Calculate score using strict deterministic weights if needed
    let score = 100;
    for (const flag of redFlags) {
      if (flag.severity === 'Critical') score -= 22;
      else if (flag.severity === 'High') score -= 12;
      else if (flag.severity === 'Medium') score -= 6;
      else if (flag.severity === 'Low') score -= 2;
    }
    const positives = Array.isArray(parsed.positives) ? parsed.positives.map(String) : [];
    score += Math.min(10, positives.length * 2);
    score = Math.max(5, Math.min(98, score));

    // Calculate grade
    let grade: 'A' | 'B' | 'C' | 'D' | 'F' = 'C';
    if (score >= 90) grade = 'A';
    else if (score >= 80) grade = 'B';
    else if (score >= 70) grade = 'C';
    else if (score >= 60) grade = 'D';
    else grade = 'F';

    let verdict = 'Standard with Caveats';
    if (grade === 'A') verdict = 'Fair & Transparent';
    else if (grade === 'B') verdict = 'Standard Consumer Terms';
    else if (grade === 'C') verdict = 'Moderate Risk / Caution Advised';
    else if (grade === 'D') verdict = 'High Risk / Invasive Clauses';
    else verdict = 'Hostile / Unacceptable Terms';

    return {
      serviceName: parsed.serviceName || suggestedName || 'Audited Digital Service',
      documentType: parsed.documentType || 'Terms of Service & Privacy Policy',
      summary: parsed.summary || 'Automated analysis performed on provided legal fine print.',
      verdict,
      safetyScore: score,
      letterGrade: grade,
      redFlags,
      positives,
    };
  } catch (error) {
    console.error('Gemini API analysis encountered an issue, running heuristic engine fallback:', error);
    return runHeuristicAudit(text, suggestedName);
  }
}

/**
 * Robust fallback heuristic engine when Gemini quota is exhausted or offline.
 * Extracts verbatim matches using regex patterns across key legal trap domains.
 */
function runHeuristicAudit(text: string, suggestedName?: string): AuditAnalysisResult {
  const flags: Omit<RedFlagRecord, 'id' | 'audit_id'>[] = [];
  const lower = text.toLowerCase();

  // 1. Mandatory Binding Arbitration
  const arbMatch = text.match(/(?:binding\s+arbitration|arbitration\s+clause|waive\s+any\s+right\s+to\s+a\s+jury\s+trial|american\s+arbitration\s+association|jams\s+rules)[^.!?\n]{0,250}[.!?]/i);
  if (arbMatch) {
    flags.push({
      title: 'Mandatory Binding Arbitration Clause',
      category: 'Forced Binding Arbitration',
      severity: 'Critical',
      verbatim_quote: arbMatch[0].trim(),
      plain_english_summary: 'You give up your right to sue the company in open civil court or have a jury trial. All disputes are handled in private arbitration.',
      consumer_impact: 'Eliminates formal legal recourse and public record; costs are shifted and private arbitrators historically favor repeat corporate defendants.',
      suggested_counteraction: 'Review section for an opt-out window (usually 30 days via written notice).',
      section_reference: 'Dispute Resolution Clause',
    });
  }

  // 2. Class Action Waiver
  const classMatch = text.match(/(?:waive\s+any\s+right\s+to\s+participate\s+in\s+a\s+class\s+action|individual\s+capacity\s+and\s+not\s+as\s+a\s+class\s+member|class\s+action\s+waiver|representative\s+action)[^.!?\n]{0,250}[.!?]/i);
  if (classMatch) {
    flags.push({
      title: 'Class-Action Lawsuit Waiver',
      category: 'Class-Action Waiver',
      severity: 'Critical',
      verbatim_quote: classMatch[0].trim(),
      plain_english_summary: 'You cannot join with other affected consumers in a joint class-action lawsuit if the company commits widespread fraud or illegal billing.',
      consumer_impact: 'Blocks collective consumer power; individual claims for minor subscription fees are economically unviable alone.',
      suggested_counteraction: 'Report deceptive trade practices directly to FTC or state consumer advocacy boards.',
      section_reference: 'Class Action Waiver Provision',
    });
  }

  // 3. Selling / Monetizing Personal Data
  const sellMatch = text.match(/(?:sell\s+(?:your\s+)?personal\s+information|share\s+(?:your\s+)?(?:data|information)\s+with\s+third[- ]party\s+advertisers|monetize\s+(?:your\s+)?data|data\s+brokers)[^.!?\n]{0,250}[.!?]/i);
  if (sellMatch) {
    flags.push({
      title: 'Third-Party Data Monetization & Reselling',
      category: 'Data Reselling & Commercial Sharing',
      severity: 'Critical',
      verbatim_quote: sellMatch[0].trim(),
      plain_english_summary: 'The service sells or trades your personal information, activity, and device profile to marketing agencies and data brokers.',
      consumer_impact: 'Personal identity and habits are commodified and sold without granular consent.',
      suggested_counteraction: 'Submit a formal CCPA/GDPR Do Not Sell My Personal Information request in account settings.',
      section_reference: 'Data Sharing & Advertising',
    });
  }

  // 4. Automatic Renewals
  const renewMatch = text.match(/(?:automatically\s+renew|recurring\s+billing|without\s+(?:prior\s+)?notice\s+your\s+subscription|renew\s+at\s+the\s+then[- ]current\s+rate)[^.!?\n]{0,250}[.!?]/i);
  if (renewMatch) {
    flags.push({
      title: 'Covert Automatic Subscription Renewal',
      category: 'Automatic Renewal & Covert Billing',
      severity: 'High',
      verbatim_quote: renewMatch[0].trim(),
      plain_english_summary: 'Subscriptions renew automatically without advance notice, often jumping from teaser rates to high non-promotional charges.',
      consumer_impact: 'Ongoing unauthorized bank deductions and dark-pattern friction when attempting to cancel.',
      suggested_counteraction: 'Set an alert 5 days before renewal date or pay using privacy cards with spending limits.',
      section_reference: 'Subscription & Renewal Terms',
    });
  }

  // 5. Unilateral Terms Changes
  const changeMatch = text.match(/(?:modify\s+these\s+terms\s+at\s+any\s+time|reserve\s+the\s+right\s+to\s+change\s+without\s+notice|continued\s+use\s+constitutes\s+acceptance)[^.!?\n]{0,250}[.!?]/i);
  if (changeMatch) {
    flags.push({
      title: 'Unilateral Contract Changes Without Notice',
      category: 'Unilateral Terms Modification',
      severity: 'High',
      verbatim_quote: changeMatch[0].trim(),
      plain_english_summary: 'The provider can secretly alter your rights, pricing, or data policies at any moment without notifying you in advance.',
      consumer_impact: 'You may unknowingly accept new binding restrictions or fees merely by continuing to open the app.',
      suggested_counteraction: 'Use UnTrap AI to re-scan policies whenever privacy banners appear.',
      section_reference: 'Amendments Provision',
    });
  }

  // 6. Broad IP Surrender
  const ipMatch = text.match(/(?:perpetual,\s+irrevocable,\s+worldwide|royalty[- ]free\s+license\s+to\s+use,\s+reproduce|create\s+derivative\s+works\s+from\s+your\s+content)[^.!?\n]{0,250}[.!?]/i);
  if (ipMatch) {
    flags.push({
      title: 'Broad Intellectual Property Surrender',
      category: 'Broad IP Surrender',
      severity: 'High',
      verbatim_quote: ipMatch[0].trim(),
      plain_english_summary: 'You grant the company an irrevocable, forever license to distribute, commercialize, or train models on content you upload.',
      consumer_impact: 'Loss of exclusive creative ownership over your photos, texts, or audio.',
      suggested_counteraction: 'Avoid uploading proprietary commercial assets or high-value intellectual property.',
      section_reference: 'User Content & Licensing',
    });
  }

  // Positives check
  const positives: string[] = [];
  if (lower.includes('do not sell') || lower.includes('never sell')) {
    positives.push('Explicit pledge: Provider does not sell personal information to data brokers.');
  }
  if (lower.includes('opt-out') || lower.includes('opt out')) {
    positives.push('Contains consumer opt-out mechanisms for marketing or arbitration.');
  }
  if (lower.includes('gdpr') || lower.includes('ccpa') || lower.includes('export your data')) {
    positives.push('Recognizes statutory data access and deletion rights.');
  }
  if (positives.length === 0) {
    positives.push('Standard commercial terms format with identifiable company contact information.');
  }

  // Calculate score
  let score = 100;
  for (const flag of flags) {
    if (flag.severity === 'Critical') score -= 22;
    else if (flag.severity === 'High') score -= 12;
    else if (flag.severity === 'Medium') score -= 6;
    else if (flag.severity === 'Low') score -= 2;
  }
  score = Math.max(15, Math.min(95, score));

  let grade: 'A' | 'B' | 'C' | 'D' | 'F' = 'C';
  if (score >= 90) grade = 'A';
  else if (score >= 80) grade = 'B';
  else if (score >= 70) grade = 'C';
  else if (score >= 60) grade = 'D';
  else grade = 'F';

  let verdict = 'Standard with Caveats';
  if (grade === 'A') verdict = 'Fair & Transparent';
  else if (grade === 'B') verdict = 'Standard Consumer Terms';
  else if (grade === 'C') verdict = 'Moderate Risk / Caution Advised';
  else if (grade === 'D') verdict = 'High Risk / Invasive Clauses';
  else verdict = 'Hostile / Unacceptable Terms';

  return {
    serviceName: suggestedName || 'Audited Agreement',
    documentType: 'Terms of Service',
    summary: `Heuristic contract audit identified ${flags.length} potential risk points, with primary concerns centered on ${flags.map(f => f.category).slice(0, 2).join(' and ') || 'standard terms'}.`,
    verdict,
    safetyScore: score,
    letterGrade: grade,
    redFlags: flags,
    positives,
  };
}
