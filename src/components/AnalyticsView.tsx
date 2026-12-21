import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  ShieldAlert, 
  Clock, 
  Database, 
  CheckCircle2, 
  AlertTriangle,
  Scale
} from 'lucide-react';
import type { Audit, AuditStats } from '../types';

interface AnalyticsViewProps {
  stats: AuditStats | null;
  audits: Audit[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ stats, audits }) => {
  if (!stats || audits.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-3">
        <BarChart3 className="w-10 h-10 text-slate-500 mx-auto" />
        <h3 className="text-base font-bold text-white">Aggregating Audit Telemetry...</h3>
        <p className="text-xs text-slate-400">Run an audit to view live risk trends and clause distribution.</p>
      </div>
    );
  }

  // Calculate total words and estimated human hours saved
  const totalWords = audits.reduce((acc, a) => acc + (a.word_count || 0), 0);
  const totalHumanMinutes = audits.reduce((acc, a) => acc + (a.reading_time_minutes || 0), 0);
  const totalHoursSaved = (totalHumanMinutes / 60).toFixed(1);

  // Calculate grade percentages
  const gradeCounts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  audits.forEach(a => {
    gradeCounts[a.letter_grade] = (gradeCounts[a.letter_grade] || 0) + 1;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-amber-400" />
              <span>Aggregate Risk & Privacy Analytics</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Empirical insights extracted across all contracts stored in the persistent relational SQLite database.
            </p>
          </div>
          <div className="text-xs text-slate-400">
            Database sample size: <span className="font-mono text-white tabular-nums">{audits.length} agreements</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Avg Safety Index</span>
            <Scale className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-white tabular-nums">
              {stats.averageSafetyScore}
            </span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Weighted across critical and high-severity clause penalties.
          </p>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Human Reading Saved</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-emerald-400 tabular-nums">
              ~{totalHoursSaved}
            </span>
            <span className="text-xs text-slate-400">hours saved</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Based on average adult 240 WPM manual contract review speed.
          </p>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Legal Words Audited</span>
            <Database className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-white tabular-nums">
              {totalWords.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400">words</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Parsed with strict JSON schema and verbatim grounding.
          </p>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>High-Risk Rate</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-rose-400 tabular-nums">
              {Math.round(((gradeCounts['D'] + gradeCounts['F']) / audits.length) * 100)}%
            </span>
            <span className="text-xs text-slate-400">Grade D / F</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Agreements containing mandatory arbitration or data selling.
          </p>
        </div>
      </div>

      {/* Two Column Grid: Grade Distribution & Most Prevalent Clauses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grade Distribution Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white tracking-tight">
              Safety Grade Distribution
            </h3>
            <span className="text-xs text-slate-400 font-mono">0–100 Scale Mapping</span>
          </div>

          <div className="space-y-3 pt-2">
            {(['A', 'B', 'C', 'D', 'F'] as const).map(grade => {
              const count = gradeCounts[grade] || 0;
              const pct = audits.length > 0 ? Math.round((count / audits.length) * 100) : 0;

              const colors = {
                A: { bar: 'bg-emerald-500', text: 'text-emerald-400', label: 'Grade A (90-100 Fair & Transparent)' },
                B: { bar: 'bg-blue-500', text: 'text-blue-400', label: 'Grade B (80-89 Standard Consumer Terms)' },
                C: { bar: 'bg-amber-500', text: 'text-amber-400', label: 'Grade C (70-79 Caution Advised)' },
                D: { bar: 'bg-orange-500', text: 'text-orange-400', label: 'Grade D (60-69 High Risk)' },
                F: { bar: 'bg-rose-500', text: 'text-rose-400', label: 'Grade F (<60 Hostile Terms)' },
              }[grade];

              return (
                <div key={grade} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-semibold ${colors.text}`}>{colors.label}</span>
                    <span className="font-mono text-slate-300 tabular-nums">{count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${colors.bar} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Most Common Legal Traps */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white tracking-tight">
              Most Prevalent Hidden Clause Traps
            </h3>
            <span className="text-xs text-slate-400">Frequency in Database</span>
          </div>

          <div className="space-y-3 pt-2">
            {stats.topRiskCategories.length === 0 ? (
              <p className="text-xs text-slate-400">No flags in database yet.</p>
            ) : (
              stats.topRiskCategories.map((item, idx) => {
                const percentage = Math.round((item.count / audits.length) * 100);
                return (
                  <div key={idx} className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-lg flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-white block">
                        {item.category}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Present in {item.count} checked policies
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-bold font-mono text-amber-400 tabular-nums">
                        {percentage}%
                      </span>
                      <span className="text-[10px] text-slate-500 block uppercase">Occurrence</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
