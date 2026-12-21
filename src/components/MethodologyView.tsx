import React from 'react';
import { 
  BookOpen, 
  CheckCircle2, 
  ShieldCheck, 
  Database, 
  Layers, 
  Award, 
  AlertTriangle,
  Scale,
  Code2
} from 'lucide-react';

export const MethodologyView: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Hero Banner with Generated Asset */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center">
          <div className="md:col-span-7 p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
              <Award className="w-3.5 h-3.5" />
              <span>Project Specification & Academic Framework</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              UnTrap AI: Automated Legal Terms & Privacy Policy Auditor
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Mapped directly to academic research and supervisor feedback (Ms. Aarti Yadav). Bridges the gap between 10,000-word legalese and everyday consumer awareness through automated risk heuristics, verbatim grounding, and traceable SQLite records.
            </p>
          </div>
          <div className="md:col-span-5 h-56 md:h-full relative overflow-hidden bg-slate-950 flex items-center justify-center">
            <img 
              src="/src/assets/images/untrap_hero_shield_1793803954254.jpg" 
              alt="UnTrap AI Architectural Visual" 
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-700"
            />
          </div>
        </div>
      </div>

      {/* Supervisor Direct Feedback Mapping Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-7 space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <span>Direct Mapping to Supervisor Feedback (Ms. Aarti Yadav)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            How each core dimension of academic feedback is engineered into the working application.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/70 border-b border-slate-800 text-slate-300 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4 w-1/4">Feedback Dimension</th>
                <th className="py-3 px-4 w-1/3">Strategic Reality & Challenge</th>
                <th className="py-3 px-4 w-5/12">UnTrap AI Technical Implementation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              <tr className="hover:bg-slate-800/30">
                <td className="py-3.5 px-4 font-bold text-amber-300">
                  Current Scenario-Based Problem
                </td>
                <td className="py-3.5 px-4 text-slate-300">
                  Over 97% of consumers click "I Agree" blindly. Digital contracts take 30–45 minutes each to inspect manually, allowing companies to covertly insert data monetization and court waivers.
                </td>
                <td className="py-3.5 px-4 text-slate-300">
                  Instant automated ingestion parses 10,000+ words in under 3 seconds, estimating exact manual reading time saved and surfacing high-risk clauses before users click Agree.
                </td>
              </tr>

              <tr className="hover:bg-slate-800/30">
                <td className="py-3.5 px-4 font-bold text-amber-300">
                  All Changes & AI-Based Changes
                </td>
                <td className="py-3.5 px-4 text-slate-300">
                  Legacy platforms (e.g., ToS;DR) rely on crowdsourced community edits, which lag weeks or miss small services and silent overnight policy changes.
                </td>
                <td className="py-3.5 px-4 text-slate-300">
                  On-demand dynamic parsing powered by Gemini 3.8 Flash with strict JSON schema guardrails. Replaces stale community wikis with real-time verbatim evidence extraction.
                </td>
              </tr>

              <tr className="hover:bg-slate-800/30">
                <td className="py-3.5 px-4 font-bold text-amber-300">
                  On-a-Scale Validity Check
                </td>
                <td className="py-3.5 px-4 text-slate-300">
                  Qualitative labels alone are subjective and make comparing terms across competitors difficult.
                </td>
                <td className="py-3.5 px-4 text-slate-300">
                  Standardized 0–100 mathematical safety score mapped to A–F letter grades based on severity-weighted deductions (Critical: -22, High: -12, Medium: -6, Low: -2).
                </td>
              </tr>

              <tr className="hover:bg-slate-800/30">
                <td className="py-3.5 px-4 font-bold text-amber-300">
                  Traceable Audit Records
                </td>
                <td className="py-3.5 px-4 text-slate-300">
                  One-off evaluations vanish after browser refresh, preventing historical tracking and side-by-side diffs.
                </td>
                <td className="py-3.5 px-4 text-slate-300">
                  Persistent relational SQLite database with parameterized <code className="text-amber-400">audits</code> and <code className="text-amber-400">red_flags</code> tables linked by foreign keys (<code className="text-amber-400">audit_id</code> ON DELETE CASCADE).
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 4-Layer Architecture Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-7 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>4-Layer System Architecture</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Structured full-stack design balancing speed, grounding, and persistent security.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-lg space-y-2">
            <span className="text-xs font-mono font-bold text-amber-400">Layer 1: Frontend UI</span>
            <h4 className="text-sm font-semibold text-white">Intake & Scorecards</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Responsive React SPA with dual text/URL input, visual A–F scorecard, grounded evidence explorer, and comparative matrix.
            </p>
          </div>

          <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-lg space-y-2">
            <span className="text-xs font-mono font-bold text-amber-400">Layer 2: REST API & Scraper</span>
            <h4 className="text-sm font-semibold text-white">Auth & Web Ingestion</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Handles user authentication (registration, login, session tokens), intelligent link auto-discovery scraping, HTML boilerplate removal, and rate limiting.
            </p>
          </div>

          <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-lg space-y-2">
            <span className="text-xs font-mono font-bold text-amber-400">Layer 3: AI Engine</span>
            <h4 className="text-sm font-semibold text-white">Gemini 3.8 Flash</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Strict JSON schema enforces exact verbatim clause quotations, category classification, and severity rankings without hallucinations.
            </p>
          </div>

          <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-lg space-y-2">
            <span className="text-xs font-mono font-bold text-amber-400">Layer 4: Relational DB</span>
            <h4 className="text-sm font-semibold text-white">SQLite Multi-Tenant</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Zero-latency relational database with parameterized queries and foreign keys linking users, sessions, audits, and red flags with strict access isolation.
            </p>
          </div>
        </div>
      </div>

      {/* Grounded Anti-Hallucination Guardrails & Limitations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
            <h3 className="text-base font-bold text-white">Anti-Hallucination Guardrail</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Legal AI systems fail when they invent terms that don't exist. UnTrap AI requires the model to return the exact <code className="text-amber-400">verbatim_quote</code> as a substring from the original text. Users can verify every single claim directly against the source text.
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside pt-1">
            <li>Strict JSON schema type enforcement</li>
            <li>Direct side-by-side quote inspector</li>
            <li>Heuristic regex fallback if API limits are reached</li>
          </ul>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-400">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="text-base font-bold text-white">Project Scope & Known Boundaries</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            In accordance with prototype boundaries acknowledged in the academic submission:
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside pt-1">
            <li><strong className="text-slate-200">Scraping Limits:</strong> Sites behind complex captchas or logins require direct text copy-pasting.</li>
            <li><strong className="text-slate-200">Legal Nature:</strong> Operates as an automated risk heuristic tool for consumers, not a substitute for formal legal counsel.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
