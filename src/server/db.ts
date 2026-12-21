import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const DB_FILE = path.resolve(process.cwd(), 'untrap_audit.sqlite');

// Initialize database
export const db = new DatabaseSync(DB_FILE);

// Enforce foreign keys and WAL mode
db.exec('PRAGMA foreign_keys = ON;');

// Create tables with relational foreign keys
export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS audits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      service_name TEXT NOT NULL,
      document_type TEXT NOT NULL,
      source_url TEXT,
      source_type TEXT NOT NULL,
      raw_text TEXT NOT NULL,
      word_count INTEGER NOT NULL,
      reading_time_minutes REAL NOT NULL,
      safety_score INTEGER NOT NULL,
      letter_grade TEXT NOT NULL,
      summary TEXT NOT NULL,
      verdict TEXT NOT NULL,
      positives_json TEXT DEFAULT '[]',
      critical_count INTEGER DEFAULT 0,
      high_count INTEGER DEFAULT 0,
      medium_count INTEGER DEFAULT 0,
      low_count INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS red_flags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      audit_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      severity TEXT NOT NULL,
      verbatim_quote TEXT NOT NULL,
      plain_english_summary TEXT NOT NULL,
      consumer_impact TEXT NOT NULL,
      suggested_counteraction TEXT NOT NULL,
      section_reference TEXT,
      FOREIGN KEY (audit_id) REFERENCES audits(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_red_flags_audit_id ON red_flags(audit_id);
    CREATE INDEX IF NOT EXISTS idx_audits_created_at ON audits(created_at);
  `);

  // Migration: Ensure user_id column exists if table was created in an earlier turn
  try {
    const tableInfoStmt = db.prepare('PRAGMA table_info(audits)');
    const columns = tableInfoStmt.all() as any[];
    const hasUserId = columns.some((col: any) => col.name === 'user_id');
    if (!hasUserId) {
      db.exec('ALTER TABLE audits ADD COLUMN user_id INTEGER;');
    }
  } catch (err) {
    console.error('Error verifying user_id column:', err);
  }

  // Check if we should seed initial academic demonstration data if empty
  const countStmt = db.prepare('SELECT COUNT(*) as count FROM audits');
  const result = countStmt.get() as { count: number };
  if (result.count === 0) {
    seedInitialDemoAudits();
  }
}

export interface RedFlagRecord {
  id?: number;
  audit_id?: number;
  title: string;
  category: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  verbatim_quote: string;
  plain_english_summary: string;
  consumer_impact: string;
  suggested_counteraction: string;
  section_reference?: string;
}

export interface AuditRecord {
  id?: number;
  user_id?: number | null;
  service_name: string;
  document_type: string;
  source_url?: string | null;
  source_type: 'pasted_text' | 'scraped_url';
  raw_text: string;
  word_count: number;
  reading_time_minutes: number;
  safety_score: number;
  letter_grade: string;
  summary: string;
  verdict: string;
  positives_json: string;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  created_at: string;
  red_flags?: RedFlagRecord[];
  positives?: string[];
}

export function saveAudit(
  audit: Omit<AuditRecord, 'id'>, 
  redFlags: Omit<RedFlagRecord, 'id' | 'audit_id'>[],
  userId?: number | null
): AuditRecord {
  const insertAuditStmt = db.prepare(`
    INSERT INTO audits (
      user_id, service_name, document_type, source_url, source_type, raw_text,
      word_count, reading_time_minutes, safety_score, letter_grade,
      summary, verdict, positives_json, critical_count, high_count,
      medium_count, low_count, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const effectiveUserId = userId !== undefined ? userId : (audit.user_id || null);

  const info = insertAuditStmt.run(
    effectiveUserId,
    audit.service_name,
    audit.document_type,
    audit.source_url || null,
    audit.source_type,
    audit.raw_text,
    audit.word_count,
    audit.reading_time_minutes,
    audit.safety_score,
    audit.letter_grade,
    audit.summary,
    audit.verdict,
    audit.positives_json,
    audit.critical_count,
    audit.high_count,
    audit.medium_count,
    audit.low_count,
    audit.created_at
  );

  const auditId = Number(info.lastInsertRowid);

  const insertFlagStmt = db.prepare(`
    INSERT INTO red_flags (
      audit_id, title, category, severity, verbatim_quote,
      plain_english_summary, consumer_impact, suggested_counteraction,
      section_reference
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const savedFlags: RedFlagRecord[] = [];
  for (const flag of redFlags) {
    const flagInfo = insertFlagStmt.run(
      auditId,
      flag.title,
      flag.category,
      flag.severity,
      flag.verbatim_quote,
      flag.plain_english_summary,
      flag.consumer_impact,
      flag.suggested_counteraction,
      flag.section_reference || null
    );
    savedFlags.push({
      id: Number(flagInfo.lastInsertRowid),
      audit_id: auditId,
      ...flag
    });
  }

  let positives: string[] = [];
  try {
    positives = JSON.parse(audit.positives_json);
  } catch {
    positives = [];
  }

  return {
    id: auditId,
    user_id: effectiveUserId,
    ...audit,
    positives,
    red_flags: savedFlags
  };
}

export function getAllAudits(userId?: number | null): AuditRecord[] {
  let rows: any[];
  if (userId) {
    // If logged in, fetch user's audits and any initial public demo audits
    const stmt = db.prepare(`
      SELECT * FROM audits WHERE user_id = ? OR user_id IS NULL ORDER BY datetime(created_at) DESC
    `);
    rows = stmt.all(userId) as any[];
  } else {
    const stmt = db.prepare(`
      SELECT * FROM audits ORDER BY datetime(created_at) DESC
    `);
    rows = stmt.all() as any[];
  }

  return rows.map(row => {
    let positives: string[] = [];
    try {
      positives = JSON.parse(row.positives_json || '[]');
    } catch {
      positives = [];
    }
    return {
      ...row,
      positives
    };
  });
}

export function getAuditById(id: number, userId?: number | null): AuditRecord | null {
  let audit: any;
  if (userId) {
    const auditStmt = db.prepare('SELECT * FROM audits WHERE id = ? AND (user_id = ? OR user_id IS NULL)');
    audit = auditStmt.get(id, userId) as any;
  } else {
    const auditStmt = db.prepare('SELECT * FROM audits WHERE id = ?');
    audit = auditStmt.get(id) as any;
  }
  if (!audit) return null;

  const flagsStmt = db.prepare("SELECT * FROM red_flags WHERE audit_id = ? ORDER BY CASE severity WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 WHEN 'Medium' THEN 3 ELSE 4 END");
  const redFlags = flagsStmt.all(id) as unknown as RedFlagRecord[];

  let positives: string[] = [];
  try {
    positives = JSON.parse(audit.positives_json || '[]');
  } catch {
    positives = [];
  }

  return {
    ...audit,
    positives,
    red_flags: redFlags
  };
}

export function deleteAuditById(id: number, userId?: number | null): boolean {
  let stmt;
  let info;
  if (userId) {
    stmt = db.prepare('DELETE FROM audits WHERE id = ? AND (user_id = ? OR user_id IS NULL)');
    info = stmt.run(id, userId);
  } else {
    stmt = db.prepare('DELETE FROM audits WHERE id = ?');
    info = stmt.run(id);
  }
  return info.changes > 0;
}

export function getAuditStats(userId?: number | null) {
  let total: number, avgScore: number, grades: any[], categories: any[], severities: any[];

  if (userId) {
    const totalAuditsStmt = db.prepare('SELECT COUNT(*) as total FROM audits WHERE user_id = ? OR user_id IS NULL');
    const avgScoreStmt = db.prepare('SELECT AVG(safety_score) as avgScore FROM audits WHERE user_id = ? OR user_id IS NULL');
    const gradeDistributionStmt = db.prepare(`
      SELECT letter_grade, COUNT(*) as count FROM audits WHERE user_id = ? OR user_id IS NULL GROUP BY letter_grade ORDER BY letter_grade
    `);
    const topCategoriesStmt = db.prepare(`
      SELECT r.category, COUNT(*) as count 
      FROM red_flags r 
      JOIN audits a ON r.audit_id = a.id 
      WHERE a.user_id = ? OR a.user_id IS NULL 
      GROUP BY r.category 
      ORDER BY count DESC LIMIT 6
    `);
    const severityDistributionStmt = db.prepare(`
      SELECT r.severity, COUNT(*) as count 
      FROM red_flags r 
      JOIN audits a ON r.audit_id = a.id 
      WHERE a.user_id = ? OR a.user_id IS NULL 
      GROUP BY r.severity
    `);

    total = (totalAuditsStmt.get(userId) as any)?.total || 0;
    avgScore = Math.round((avgScoreStmt.get(userId) as any)?.avgScore || 0);
    grades = gradeDistributionStmt.all(userId) as unknown as { letter_grade: string; count: number }[];
    categories = topCategoriesStmt.all(userId) as unknown as { category: string; count: number }[];
    severities = severityDistributionStmt.all(userId) as unknown as { severity: string; count: number }[];
  } else {
    const totalAuditsStmt = db.prepare('SELECT COUNT(*) as total FROM audits');
    const avgScoreStmt = db.prepare('SELECT AVG(safety_score) as avgScore FROM audits');
    const gradeDistributionStmt = db.prepare(`
      SELECT letter_grade, COUNT(*) as count FROM audits GROUP BY letter_grade ORDER BY letter_grade
    `);
    const topCategoriesStmt = db.prepare(`
      SELECT category, COUNT(*) as count FROM red_flags GROUP BY category ORDER BY count DESC LIMIT 6
    `);
    const severityDistributionStmt = db.prepare(`
      SELECT severity, COUNT(*) as count FROM red_flags GROUP BY severity
    `);

    total = (totalAuditsStmt.get() as any)?.total || 0;
    avgScore = Math.round((avgScoreStmt.get() as any)?.avgScore || 0);
    grades = gradeDistributionStmt.all() as unknown as { letter_grade: string; count: number }[];
    categories = topCategoriesStmt.all() as unknown as { category: string; count: number }[];
    severities = severityDistributionStmt.all() as unknown as { severity: string; count: number }[];
  }

  return {
    totalAudits: total,
    averageSafetyScore: avgScore,
    gradeDistribution: grades,
    topRiskCategories: categories,
    severityDistribution: severities
  };
}

function seedInitialDemoAudits() {
  const sample1Flags: Omit<RedFlagRecord, 'id' | 'audit_id'>[] = [
    {
      title: 'Mandatory Binding Individual Arbitration',
      category: 'Forced Binding Arbitration',
      severity: 'Critical',
      verbatim_quote: 'YOU AGREE THAT ALL DISPUTES BETWEEN YOU AND APEXSTREAM MUST BE RESOLVED BY BINDING, INDIVIDUAL ARBITRATION. YOU WAIVE YOUR RIGHT TO A JURY TRIAL.',
      plain_english_summary: 'You surrender your constitutional right to take the company to a court of law or have a jury hear your case. Disputes must go through private arbitration paid in part by the company.',
      consumer_impact: 'Eliminates legal recourse in public court; arbitrations statistically favor corporations and limit discovery.',
      suggested_counteraction: 'Look for the 30-day mail-in opt-out provision, or refrain from storing financial assets.',
      section_reference: 'Section 14.1 (Dispute Resolution)'
    },
    {
      title: 'Class-Action Lawsuit Waiver',
      category: 'Class-Action Waiver',
      severity: 'Critical',
      verbatim_quote: 'YOU AND APEXSTREAM AGREE THAT EACH MAY BRING CLAIMS AGAINST THE OTHER ONLY IN YOUR OR ITS INDIVIDUAL CAPACITY AND NOT AS A PLAINTIFF OR CLASS MEMBER IN ANY PURPORTED CLASS OR REPRESENTATIVE PROCEEDING.',
      plain_english_summary: 'If ApexStream unlawfully charges millions of users $10 each, you cannot band together in a joint lawsuit to demand collective compensation.',
      consumer_impact: 'Prevents mass-action legal recovery, making small financial damages economically impossible to contest.',
      suggested_counteraction: 'Submit individual complaints directly to state Attorneys General or consumer protection bureaus.',
      section_reference: 'Section 14.4 (Class Action Waiver)'
    },
    {
      title: 'Perpetual Commercial Sublicensing of User Content',
      category: 'Broad IP Surrender',
      severity: 'High',
      verbatim_quote: 'By submitting, posting, or displaying content on or through the Services, you grant us a worldwide, non-exclusive, royalty-free, transferable, sublicensable license to use, host, store, reproduce, modify, create derivative works, communicate, publish, publicly perform, publicly display and distribute such content for commercial marketing and AI training purposes.',
      plain_english_summary: 'ApexStream can take your photos, text, and videos and license or sell them to advertisers or use them to train generative models without paying you a cent.',
      consumer_impact: 'Total loss of control over personal creative work and likeness.',
      suggested_counteraction: 'Do not upload original creative portfolio work or proprietary company documents.',
      section_reference: 'Section 6.2 (User Content License)'
    },
    {
      title: 'Stealth Auto-Renewal Without Notice',
      category: 'Automatic Renewal & Covert Billing',
      severity: 'High',
      verbatim_quote: 'Your subscription will automatically renew at the then-current non-promotional rate at the end of each billing cycle without prior notification unless canceled at least 48 hours prior to renewal.',
      plain_english_summary: 'Introductory promotional rates automatically balloon into high regular rates and renew without warning email.',
      consumer_impact: 'Unexpected bank account charges and difficult cancellation friction.',
      suggested_counteraction: 'Use virtual disposable cards (Privacy.com) or set immediate calendar reminders upon signing up.',
      section_reference: 'Section 8.3 (Billing & Automatic Renewal)'
    },
    {
      title: 'Unilateral Policy Modifications Without Prior Notice',
      category: 'Unilateral Terms Modification',
      severity: 'Medium',
      verbatim_quote: 'ApexStream reserves the right to modify these Terms at any time. Continued use of the Services after any such changes shall constitute your consent to such changes.',
      plain_english_summary: 'The company can change rules or fees anytime, and if you simply log in the next day, you legally agree to everything they altered.',
      consumer_impact: 'Contracts become moving targets where consumer rights can be silently stripped overnight.',
      suggested_counteraction: 'Periodically re-audit policies using UnTrap AI to detect silent changes.',
      section_reference: 'Section 18 (Amendments)'
    }
  ];

  saveAudit({
    user_id: null,
    service_name: 'ApexStream Entertainment',
    document_type: 'Terms of Service',
    source_url: 'https://apexstream.example.com/legal/terms',
    source_type: 'pasted_text',
    raw_text: 'APEXSTREAM TERMS OF SERVICE\nLast Updated: October 2026\n\n1. Acceptance of Terms...\n[Full contract excerpt stored in SQLite]\n\n14. Dispute Resolution...\nYOU AGREE THAT ALL DISPUTES BETWEEN YOU AND APEXSTREAM MUST BE RESOLVED BY BINDING, INDIVIDUAL ARBITRATION. YOU WAIVE YOUR RIGHT TO A JURY TRIAL...\n\nYOU AND APEXSTREAM AGREE THAT EACH MAY BRING CLAIMS AGAINST THE OTHER ONLY IN YOUR OR ITS INDIVIDUAL CAPACITY AND NOT AS A PLAINTIFF OR CLASS MEMBER IN ANY PURPORTED CLASS OR REPRESENTATIVE PROCEEDING...',
    word_count: 8450,
    reading_time_minutes: 33.8,
    safety_score: 38,
    letter_grade: 'F',
    summary: 'ApexStream employs deeply restrictive consumer terms containing mandatory binding arbitration, class-action waivers, stealth auto-renewal, and sweeping commercial licenses over user media.',
    verdict: 'Hostile / Unacceptable Terms',
    positives_json: JSON.stringify([
      'Provides a standard 14-day refund window for unopened digital goods',
      'Uses SSL/TLS encryption in transit for billing transactions'
    ]),
    critical_count: 2,
    high_count: 2,
    medium_count: 1,
    low_count: 0,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString()
  }, sample1Flags, null);

  const sample2Flags: Omit<RedFlagRecord, 'id' | 'audit_id'>[] = [
    {
      title: 'Third-Party Analytics Telemetry',
      category: 'Excessive Tracking & Biometrics',
      severity: 'Low',
      verbatim_quote: 'We use aggregated, anonymized telemetry metrics to measure server latency and error rates across self-hosted clusters.',
      plain_english_summary: 'Collects anonymized crash diagnostics with no device fingerprinting or identity tracking.',
      consumer_impact: 'Minimal privacy impact; data cannot be linked back to personal identity.',
      suggested_counteraction: 'Can be disabled with a simple config flag (--no-telemetry).',
      section_reference: 'Section 4.1 (Diagnostics)'
    }
  ];

  saveAudit({
    user_id: null,
    service_name: 'OpenTrust Cloud Engine',
    document_type: 'Privacy Policy & Terms',
    source_url: 'https://opentrust.org/terms',
    source_type: 'pasted_text',
    raw_text: 'OpenTrust Open Source Cloud Services Terms of Service...\nWe do not sell personal data. You retain 100% copyright over your data. Disputes are resolved in standard local civil courts without forced arbitration clauses.',
    word_count: 1620,
    reading_time_minutes: 6.5,
    safety_score: 96,
    letter_grade: 'A',
    summary: 'Exemplary privacy-first policy that guarantees full user data ownership, avoids forced arbitration, and provides simple 1-click account and data deletion.',
    verdict: 'Fair & Transparent',
    positives_json: JSON.stringify([
      'Explicit commitment: Zero selling or sharing of user data with advertisers',
      'No forced arbitration; preserves full constitutional right to jury trial and class actions',
      'Plain-language 30-day advance notice for any contractual updates with opt-out termination',
      'One-click full data export in standard open JSON/CSV format',
      'Immediate data erasure from all active backups within 72 hours of deletion'
    ]),
    critical_count: 0,
    high_count: 0,
    medium_count: 0,
    low_count: 1,
    created_at: new Date(Date.now() - 86400000).toISOString()
  }, sample2Flags, null);
}
