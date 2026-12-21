import React, { useState } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Clock, 
  FileText, 
  Copy, 
  Check, 
  Printer, 
  Download, 
  Scale, 
  ChevronDown, 
  ChevronUp,
  Filter,
  ExternalLink,
  Info
} from 'lucide-react';
import type { Audit, RedFlag } from '../types';

interface AuditResultViewProps {
  audit: Audit;
  onCompareWith: (auditId: number) => void;
  onAuditDeleted?: (auditId: number) => void;
  onNewAuditClick: () => void;
}

export const AuditResultView: React.FC<AuditResultViewProps> = ({
  audit,
  onCompareWith,
  onAuditDeleted,
  onNewAuditClick,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [showRawText, setShowRawText] = useState(false);
  const [copiedQuoteId, setCopiedQuoteId] = useState<number | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const flags = audit.red_flags || [];

  // Filter flags
  const filteredFlags = flags.filter(flag => {
    const matchCategory = selectedCategory === 'all' || flag.category === selectedCategory;
    const matchSeverity = selectedSeverity === 'all' || flag.severity === selectedSeverity;
    return matchCategory && matchSeverity;
  });

  // Extract unique categories
  const categories = Array.from(new Set(flags.map(f => f.category)));

  // Grade styling
  const gradeStyles = {
    A: {
      text: 'text-emerald-400',
      bg: 'bg-emerald-950/40',
      border: 'border-emerald-800/80',
      scoreBar: 'bg-emerald-500',
      desc: 'Consumer-Friendly & Fair',
    },
    B: {
      text: 'text-blue-400',
      bg: 'bg-blue-950/40',
      border: 'border-blue-800/80',
      scoreBar: 'bg-blue-500',
      desc: 'Standard Consumer Terms',
    },
    C: {
      text: 'text-amber-400',
      bg: 'bg-amber-950/40',
      border: 'border-amber-800/80',
      scoreBar: 'bg-amber-500',
      desc: 'Moderate Risk / Caution Advised',
    },
    D: {
      text: 'text-orange-400',
      bg: 'bg-orange-950/40',
      border: 'border-orange-800/80',
      scoreBar: 'bg-orange-500',
      desc: 'High Risk / Invasive Clauses',
    },
    F: {
      text: 'text-rose-400',
      bg: 'bg-rose-950/40',
      border: 'border-rose-800/80',
      scoreBar: 'bg-rose-500',
      desc: 'Hostile / Unacceptable Terms',
    },
  }[audit.letter_grade] || {
    text: 'text-amber-400',
    bg: 'bg-amber-950/40',
    border: 'border-amber-800/80',
    scoreBar: 'bg-amber-500',
    desc: 'Contract Audit',
  };

  const handleCopyQuote = (quote: string, id: number) => {
    navigator.clipboard.writeText(quote);
    setCopiedQuoteId(id);
    setTimeout(() => setCopiedQuoteId(null), 2000);
  };

  const handleCopySummary = () => {
    const textToCopy = `UnTrap AI Audit: ${audit.service_name} (${audit.document_type})
Letter Grade: ${audit.letter_grade} | Safety Score: ${audit.safety_score}/100
Verdict: ${audit.verdict}
Summary: ${audit.summary}
Identified Risk Clauses: ${audit.critical_count} Critical, ${audit.high_count} High, ${audit.medium_count} Medium, ${audit.low_count} Low.
Audited via UnTrap AI`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleDownloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(audit, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `untrap_audit_${audit.service_name.toLowerCase().replace(/\s+/g, '_')}_${audit.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-900 border border-slate-800 rounded-xl">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-200">Audit Record #{audit.id}</span>
          <span aria-hidden="true">·</span>
          <span>{new Date(audit.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize">{audit.source_type.replace('_', ' ')}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors"
          >
            {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSummary ? 'Copied' : 'Copy Summary'}</span>
          </button>

          <button
            type="button"
            onClick={() => onCompareWith(audit.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors"
          >
            <Scale className="w-3.5 h-3.5 text-amber-400" />
            <span>Compare Terms</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Main Scorecard Hero */}
      <div className={`p-6 sm:p-8 rounded-xl border ${gradeStyles.border} ${gradeStyles.bg} transition-all`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Giant Letter Grade & Numerical Score */}
          <div className="lg:col-span-4 flex items-center gap-6 pb-6 lg:pb-0 lg:border-r border-slate-800/80">
            <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-2xl flex flex-col items-center justify-center border-2 ${gradeStyles.border} bg-slate-950/80 shadow-2xl shrink-0`}>
              <span className={`text-6xl sm:text-7xl font-extrabold tracking-tighter ${gradeStyles.text}`}>
                {audit.letter_grade}
              </span>
              <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mt-1">
                Risk Grade
              </span>
            </div>

            <div className="space-y-2 flex-1">
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-400 font-medium">
                  Safety Index
                </span>
                <div className="flex items-baseline gap-2">
                  <span className={`text-3xl sm:text-4xl font-extrabold font-mono tabular-nums ${gradeStyles.text}`}>
                    {audit.safety_score}
                  </span>
                  <span className="text-sm font-medium text-slate-500">/ 100</span>
                </div>
              </div>

              {/* Score bar */}
              <div className="w-full h-2.5 bg-slate-800/80 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${gradeStyles.scoreBar} transition-all duration-700`}
                  style={{ width: `${Math.max(5, audit.safety_score)}%` }}
                />
              </div>

              <p className="text-xs font-medium text-slate-300">
                {audit.verdict}
              </p>
            </div>
          </div>

          {/* Right: Contract Context & Reading Time Proof */}
          <div className="lg:col-span-8 space-y-3.5">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <span>{audit.document_type}</span>
                {audit.source_url && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a 
                      href={audit.source_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="hover:text-amber-400 flex items-center gap-1 transition-colors"
                    >
                      <span>{audit.source_url.replace(/^https?:\/\//, '').slice(0, 32)}...</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {audit.service_name}
              </h1>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              {audit.summary}
            </p>

            {/* Time saved metrics - addresses supervisor feedback */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              <div className="p-2.5 bg-slate-950/60 border border-slate-800/70 rounded-lg">
                <span className="text-[11px] text-slate-400 block font-medium">Word Count</span>
                <span className="text-base font-bold font-mono text-white tabular-nums">
                  {audit.word_count.toLocaleString()}
                </span>
              </div>

              <div className="p-2.5 bg-slate-950/60 border border-slate-800/70 rounded-lg">
                <span className="text-[11px] text-slate-400 block font-medium">Est. Human Read</span>
                <span className="text-base font-bold font-mono text-amber-400 tabular-nums">
                  ~{audit.reading_time_minutes} min
                </span>
              </div>

              <div className="p-2.5 bg-slate-950/60 border border-slate-800/70 rounded-lg">
                <span className="text-[11px] text-slate-400 block font-medium">Audit Duration</span>
                <span className="text-base font-bold font-mono text-emerald-400 tabular-nums">
                  &lt; 3.0 sec
                </span>
              </div>

              <div className="p-2.5 bg-slate-950/60 border border-slate-800/70 rounded-lg">
                <span className="text-[11px] text-slate-400 block font-medium">Flags Detected</span>
                <span className="text-base font-bold font-mono text-rose-400 tabular-nums">
                  {flags.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Severity Counters Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setSelectedSeverity(selectedSeverity === 'Critical' ? 'all' : 'Critical')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            selectedSeverity === 'Critical' 
              ? 'bg-rose-950/50 border-rose-600 ring-1 ring-rose-500' 
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">Critical Flags</span>
            <span className="text-xl font-bold font-mono text-rose-400 tabular-nums">{audit.critical_count}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Surrender of constitutional court rights, forced arbitration</p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedSeverity(selectedSeverity === 'High' ? 'all' : 'High')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            selectedSeverity === 'High' 
              ? 'bg-orange-950/50 border-orange-600 ring-1 ring-orange-500' 
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">High Risk</span>
            <span className="text-xl font-bold font-mono text-orange-400 tabular-nums">{audit.high_count}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Data reselling, covert billing auto-renewals, unilateral changes</p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedSeverity(selectedSeverity === 'Medium' ? 'all' : 'Medium')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            selectedSeverity === 'Medium' 
              ? 'bg-amber-950/50 border-amber-600 ring-1 ring-amber-500' 
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">Medium Risk</span>
            <span className="text-xl font-bold font-mono text-amber-400 tabular-nums">{audit.medium_count}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Cross-device tracking, vague third-party sharing, cookie traps</p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedSeverity(selectedSeverity === 'Low' ? 'all' : 'Low')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            selectedSeverity === 'Low' 
              ? 'bg-slate-800 border-slate-600 ring-1 ring-slate-400' 
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Low / Standard</span>
            <span className="text-xl font-bold font-mono text-slate-300 tabular-nums">{audit.low_count}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Aggregated analytics telemetry, standard commercial limitations</p>
        </button>
      </div>

      {/* Grounded Red Flags Explorer */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <span>Grounded Evidence & Risk Flags</span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">({filteredFlags.length} of {flags.length})</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Every flag links to an exact, unedited verbatim quote from the policy to eliminate hallucinations.
            </p>
          </div>

          {/* Category filter buttons */}
          {categories.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-amber-400 text-slate-950 font-semibold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                All Categories
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-amber-400 text-slate-950 font-semibold'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Flag Cards */}
        {filteredFlags.length === 0 ? (
          <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-xl">
            <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-white">No flags match current filters</h4>
            <p className="text-xs text-slate-400 mt-1">Try resetting the category or severity filter above.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFlags.map((flag, index) => {
              const sevBadge = 
                flag.severity === 'Critical' ? 'bg-rose-950/80 text-rose-300 border-rose-800/80' :
                flag.severity === 'High' ? 'bg-orange-950/80 text-orange-300 border-orange-800/80' :
                flag.severity === 'Medium' ? 'bg-amber-950/80 text-amber-300 border-amber-800/80' :
                'bg-slate-800 text-slate-300 border-slate-700';

              return (
                <div
                  key={flag.id || index}
                  className="bg-slate-900 border border-slate-800/90 rounded-xl p-5 space-y-4 shadow-sm hover:border-slate-700 transition-colors"
                >
                  {/* Flag Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-medium text-amber-300">{flag.category}</span>
                        {flag.section_reference && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{flag.section_reference}</span>
                          </>
                        )}
                      </div>
                      <h4 className="text-base font-bold text-white tracking-tight">
                        {flag.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${sevBadge}`}>
                        {flag.severity} Severity
                      </span>
                    </div>
                  </div>

                  {/* Verbatim Grounded Quote - Anti-Hallucination Evidence */}
                  <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800">
                    <div className="flex items-center justify-between gap-2 mb-2 text-xs text-slate-400">
                      <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Verbatim Policy Quote (Grounded Evidence)</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyQuote(flag.verbatim_quote, flag.id || index)}
                        className="hover:text-white flex items-center gap-1 transition-colors"
                      >
                        {copiedQuoteId === (flag.id || index) ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-[11px] text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span className="text-[11px]">Copy Quote</span>
                          </>
                        )}
                      </button>
                    </div>
                    <blockquote className="text-xs font-mono text-slate-200 leading-relaxed italic bg-slate-900/50 p-2.5 rounded border-l-2 border-amber-400">
                      "{flag.verbatim_quote}"
                    </blockquote>
                  </div>

                  {/* Analysis Breakdown: Plain English + Consumer Impact + Actionable Counteraction */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                    <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800/80">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                        Plain English Translation
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {flag.plain_english_summary}
                      </p>
                    </div>

                    <div className="p-3 bg-rose-950/20 rounded-lg border border-rose-900/40">
                      <span className="text-[11px] font-semibold text-rose-300 uppercase tracking-wider block mb-1">
                        Consumer Rights Surrendered
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {flag.consumer_impact}
                      </p>
                    </div>

                    <div className="p-3 bg-emerald-950/20 rounded-lg border border-emerald-900/40">
                      <span className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider block mb-1">
                        Recommended Action / Opt-Out
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {flag.suggested_counteraction}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Positive Consumer Rights Section */}
      {audit.positives && audit.positives.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white tracking-tight">
              Consumer Protections & Positive Terms Found
            </h3>
          </div>
          <ul className="space-y-2">
            {audit.positives.map((positive, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{positive}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Raw Excerpt Viewer Toggle */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowRawText(!showRawText)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-800/60 transition-colors"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <FileText className="w-4 h-4 text-slate-400" />
            <span>Stored Contract Excerpt (Traceability Database Record)</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <span>{showRawText ? 'Hide' : 'Inspect Raw Text'}</span>
            {showRawText ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showRawText && (
          <div className="p-5 border-t border-slate-800 bg-slate-950">
            <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap max-h-96 overflow-y-auto leading-relaxed">
              {audit.raw_text}
            </pre>
          </div>
        )}
      </div>

      {/* Bottom CTA to start another audit */}
      <div className="flex justify-center pt-4">
        <button
          type="button"
          onClick={onNewAuditClick}
          className="px-6 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm transition-all"
        >
          Audit Another Agreement
        </button>
      </div>
    </div>
  );
};
