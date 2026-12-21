import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  ArrowLeftRight, 
  ShieldCheck, 
  AlertTriangle, 
  Check, 
  X, 
  ChevronRight,
  TrendingUp,
  FileText
} from 'lucide-react';
import type { Audit, ComparisonResult } from '../types';

interface ComparisonViewProps {
  audits: Audit[];
  initialAuditId1?: number;
  initialAuditId2?: number;
  onAuditSelect: (auditId: number) => void;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({
  audits,
  initialAuditId1,
  initialAuditId2,
  onAuditSelect,
}) => {
  const [auditId1, setAuditId1] = useState<number | ''>(
    initialAuditId1 || (audits.length > 0 ? audits[0].id : '')
  );
  const [auditId2, setAuditId2] = useState<number | ''>(
    initialAuditId2 || (audits.length > 1 ? audits[1].id : (audits.length > 0 ? audits[0].id : ''))
  );

  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (audits.length >= 2 && !auditId2 && audits[0].id !== audits[1].id) {
      setAuditId2(audits[1].id);
    }
  }, [audits]);

  useEffect(() => {
    if (auditId1 && auditId2) {
      fetchComparison(Number(auditId1), Number(auditId2));
    }
  }, [auditId1, auditId2]);

  const fetchComparison = async (id1: number, id2: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auditId1: id1, auditId2: id2 }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to compare agreements');
      }
      setComparison(data);
    } catch (err: any) {
      console.error('Error fetching comparison:', err);
      setError(err.message || 'Failed to compute comparison matrix');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwap = () => {
    const temp = auditId1;
    setAuditId1(auditId2);
    setAuditId2(temp);
  };

  if (audits.length < 2) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-4">
        <Scale className="w-12 h-12 text-amber-400 mx-auto" />
        <h3 className="text-lg font-bold text-white">Need At Least Two Audits to Compare</h3>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          UnTrap AI lets you compare terms across competitors or track how the same company's policies have changed over time.
        </p>
        <p className="text-xs text-amber-300">
          Tip: Run a new audit or load one of the quick test policies in the Audit Studio!
        </p>
      </div>
    );
  }

  const gradeColors: Record<string, string> = {
    A: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/80',
    B: 'text-blue-400 bg-blue-950/40 border-blue-800/80',
    C: 'text-amber-400 bg-amber-950/40 border-amber-800/80',
    D: 'text-orange-400 bg-orange-950/40 border-orange-800/80',
    F: 'text-rose-400 bg-rose-950/40 border-rose-800/80',
  };

  return (
    <div className="space-y-6">
      {/* Header and Selectors */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Scale className="w-5 h-5 text-amber-400" />
              <span>Comparative Policy Matrix</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Side-by-side risk evaluation to determine which terms provide superior consumer protections.
            </p>
          </div>

          <div className="text-xs text-slate-400">
            Database records available: <span className="font-mono text-white tabular-nums">{audits.length}</span>
          </div>
        </div>

        {/* Dropdown Pickers */}
        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center pt-4">
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Agreement A (Baseline)
            </label>
            <select
              value={auditId1}
              onChange={(e) => setAuditId1(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-400 transition-colors"
            >
              {audits.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.service_name} — Grade {a.letter_grade} ({a.safety_score}/100)
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-center py-2 md:py-0">
            <button
              type="button"
              onClick={handleSwap}
              title="Swap agreements"
              className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Agreement B (Comparison Target)
            </label>
            <select
              value={auditId2}
              onChange={(e) => setAuditId2(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-400 transition-colors"
            >
              {audits.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.service_name} — Grade {a.letter_grade} ({a.safety_score}/100)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-xl">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-300">Computing differential clause matrix...</p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-900 rounded-xl text-xs text-rose-300">
          {error}
        </div>
      )}

      {comparison && !isLoading && (
        <div className="space-y-6">
          {/* Summary Verdict Callout */}
          <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 block mb-1">
                Comparative Conclusion
              </span>
              <h3 className="text-lg font-bold text-white">
                {comparison.scoreDiff === 0 ? (
                  <span>Both agreements exhibit equivalent consumer protection levels.</span>
                ) : (
                  <span>
                    <strong className="text-amber-300 font-extrabold">{comparison.saferChoice}</strong> is significantly safer ({Math.abs(comparison.scoreDiff)} safety score points difference).
                  </span>
                )}
              </h3>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onAuditSelect(comparison.audit1.id)}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md transition-colors"
              >
                Inspect {comparison.audit1.service_name}
              </button>
              <button
                type="button"
                onClick={() => onAuditSelect(comparison.audit2.id)}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md transition-colors"
              >
                Inspect {comparison.audit2.service_name}
              </button>
            </div>
          </div>

          {/* Side-by-Side Dual Scorecards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Card: Audit 1 */}
            <div className={`p-6 rounded-xl border ${gradeColors[comparison.audit1.letter_grade] || 'border-slate-800 bg-slate-900'}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-400 block">{comparison.audit1.document_type}</span>
                  <h4 className="text-xl font-bold text-white tracking-tight mt-0.5">
                    {comparison.audit1.service_name}
                  </h4>
                </div>
                <div className="w-16 h-16 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-center shrink-0">
                  <span className="text-3xl font-extrabold">
                    {comparison.audit1.letter_grade}
                  </span>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Grade</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Safety Index:</span>
                  <span className="font-mono font-bold text-white tabular-nums">{comparison.audit1.safety_score} / 100</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Word Count:</span>
                  <span className="font-mono text-slate-300 tabular-nums">{comparison.audit1.word_count.toLocaleString()} words</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Human Reading Time:</span>
                  <span className="font-mono text-amber-300 tabular-nums">~{comparison.audit1.reading_time_minutes} min</span>
                </div>
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-400">Risk Severity Breakdown:</span>
                  <span className="font-mono text-xs tabular-nums text-slate-300">
                    <span className="text-rose-400 font-bold">{comparison.audit1.critical_count} Crit</span> · {' '}
                    <span className="text-orange-400 font-bold">{comparison.audit1.high_count} High</span> · {' '}
                    <span className="text-amber-400 font-bold">{comparison.audit1.medium_count} Med</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right Card: Audit 2 */}
            <div className={`p-6 rounded-xl border ${gradeColors[comparison.audit2.letter_grade] || 'border-slate-800 bg-slate-900'}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-400 block">{comparison.audit2.document_type}</span>
                  <h4 className="text-xl font-bold text-white tracking-tight mt-0.5">
                    {comparison.audit2.service_name}
                  </h4>
                </div>
                <div className="w-16 h-16 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-center shrink-0">
                  <span className="text-3xl font-extrabold">
                    {comparison.audit2.letter_grade}
                  </span>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Grade</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Safety Index:</span>
                  <span className="font-mono font-bold text-white tabular-nums">{comparison.audit2.safety_score} / 100</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Word Count:</span>
                  <span className="font-mono text-slate-300 tabular-nums">{comparison.audit2.word_count.toLocaleString()} words</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Human Reading Time:</span>
                  <span className="font-mono text-amber-300 tabular-nums">~{comparison.audit2.reading_time_minutes} min</span>
                </div>
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-400">Risk Severity Breakdown:</span>
                  <span className="font-mono text-xs tabular-nums text-slate-300">
                    <span className="text-rose-400 font-bold">{comparison.audit2.critical_count} Crit</span> · {' '}
                    <span className="text-orange-400 font-bold">{comparison.audit2.high_count} High</span> · {' '}
                    <span className="text-amber-400 font-bold">{comparison.audit2.medium_count} Med</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Risk Category Matrix Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 sm:p-5 border-b border-slate-800">
              <h3 className="text-base font-bold text-white tracking-tight">
                Clause-by-Clause Category Comparison Matrix
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Evaluates key legal traps (arbitration, data reselling, auto-renewals) across both policies.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/70 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4 w-1/3">Predatory Risk Category</th>
                    <th className="py-3 px-4 w-1/3">{comparison.audit1.service_name}</th>
                    <th className="py-3 px-4 w-1/3">{comparison.audit2.service_name}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {comparison.categoryComparison.map((catItem, idx) => {
                    const has1 = catItem.audit1Count > 0;
                    const has2 = catItem.audit2Count > 0;

                    return (
                      <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-slate-200">
                          {catItem.category}
                        </td>

                        {/* Audit 1 status */}
                        <td className="py-3.5 px-4">
                          {has1 ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1 font-semibold text-rose-400">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>Present ({catItem.audit1Count})</span>
                              </span>
                              <p className="text-[11px] text-slate-400 line-clamp-2 italic">
                                "{catItem.audit1Flags[0]?.verbatim_quote.slice(0, 110)}..."
                              </p>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                              <Check className="w-3.5 h-3.5" />
                              <span>Not detected (Safe)</span>
                            </span>
                          )}
                        </td>

                        {/* Audit 2 status */}
                        <td className="py-3.5 px-4">
                          {has2 ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1 font-semibold text-rose-400">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>Present ({catItem.audit2Count})</span>
                              </span>
                              <p className="text-[11px] text-slate-400 line-clamp-2 italic">
                                "{catItem.audit2Flags[0]?.verbatim_quote.slice(0, 110)}..."
                              </p>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                              <Check className="w-3.5 h-3.5" />
                              <span>Not detected (Safe)</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
