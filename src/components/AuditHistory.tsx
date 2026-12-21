import React, { useState } from 'react';
import { 
  Database, 
  Search, 
  Filter, 
  Trash2, 
  ExternalLink, 
  Scale, 
  Eye, 
  Clock, 
  Calendar, 
  Download,
  AlertCircle
} from 'lucide-react';
import type { Audit, LetterGrade } from '../types';

interface AuditHistoryProps {
  audits: Audit[];
  onSelectAudit: (auditId: number) => void;
  onCompareAudits: (auditId: number) => void;
  onDeleteAudit: (auditId: number) => void;
  onNewAuditClick: () => void;
}

export const AuditHistory: React.FC<AuditHistoryProps> = ({
  audits,
  onSelectAudit,
  onCompareAudits,
  onDeleteAudit,
  onNewAuditClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'score' | 'words'>('date');
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Filter and sort
  const filteredAudits = audits.filter(audit => {
    const matchesSearch = 
      audit.service_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      audit.document_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      audit.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGrade = gradeFilter === 'all' || audit.letter_grade === gradeFilter;
    return matchesSearch && matchesGrade;
  }).sort((a, b) => {
    if (sortBy === 'score') return b.safety_score - a.safety_score;
    if (sortBy === 'words') return b.word_count - a.word_count;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const gradeColors: Record<LetterGrade, string> = {
    A: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/80',
    B: 'text-blue-400 bg-blue-950/60 border-blue-800/80',
    C: 'text-amber-400 bg-amber-950/60 border-amber-800/80',
    D: 'text-orange-400 bg-orange-950/60 border-orange-800/80',
    F: 'text-rose-400 bg-rose-950/60 border-rose-800/80',
  };

  const handleExportAll = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(audits, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `untrap_audit_history_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Database className="w-5 h-5 text-amber-400" />
              <span>Traceable Audit History (SQLite Database)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Parameterized relational records ensuring end-to-end auditability and historical contract tracking.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportAll}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export All Records</span>
            </button>
            <button
              type="button"
              onClick={onNewAuditClick}
              className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors"
            >
              New Audit
            </button>
          </div>
        </div>

        {/* Search and Filters Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-4">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by company name, document type, or clause..."
              className="w-full pl-9 pr-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs sm:text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-amber-400 transition-colors"
            >
              <option value="all">All Letter Grades</option>
              <option value="A">Grade A (90–100 Safe)</option>
              <option value="B">Grade B (80–89 Standard)</option>
              <option value="C">Grade C (70–79 Caution)</option>
              <option value="D">Grade D (60–69 High Risk)</option>
              <option value="F">Grade F (&lt;60 Hostile)</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-amber-400 transition-colors"
            >
              <option value="date">Sort: Most Recent First</option>
              <option value="score">Sort: Highest Safety Score</option>
              <option value="words">Sort: Longest Word Count</option>
            </select>
          </div>
        </div>
      </div>

      {/* Audits Table */}
      {filteredAudits.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-xl space-y-3">
          <Database className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Audit Records Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {searchQuery || gradeFilter !== 'all' 
              ? 'Try clearing the search query or grade filter.' 
              : 'Paste your first Terms of Service in the Audit Studio to generate a verifiable SQLite record.'}
          </p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/70 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                  <th className="py-3 px-4">Audit ID</th>
                  <th className="py-3 px-4">Service & Document</th>
                  <th className="py-3 px-4">Safety Score & Grade</th>
                  <th className="py-3 px-4">Length & Read Time</th>
                  <th className="py-3 px-4">Flags Detected</th>
                  <th className="py-3 px-4">Date Audited</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredAudits.map((audit) => (
                  <tr key={audit.id} className="hover:bg-slate-800/40 transition-colors group">
                    {/* ID */}
                    <td className="py-3.5 px-4 font-mono text-slate-500 tabular-nums">
                      #{audit.id}
                    </td>

                    {/* Service & Doc */}
                    <td className="py-3.5 px-4">
                      <div>
                        <span className="font-bold text-white text-sm group-hover:text-amber-300 transition-colors block">
                          {audit.service_name}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {audit.document_type}
                        </span>
                      </div>
                    </td>

                    {/* Score & Grade */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm border font-mono ${gradeColors[audit.letter_grade]}`}>
                          {audit.letter_grade}
                        </span>
                        <div>
                          <span className="font-bold font-mono text-white text-xs tabular-nums">
                            {audit.safety_score}/100
                          </span>
                          <span className="text-[10px] text-slate-400 block truncate max-w-[140px]">
                            {audit.verdict}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Length & Time */}
                    <td className="py-3.5 px-4">
                      <div>
                        <span className="font-mono text-slate-300 tabular-nums">
                          {audit.word_count.toLocaleString()} words
                        </span>
                        <span className="text-[11px] text-amber-400/90 block">
                          ~{audit.reading_time_minutes} min read
                        </span>
                      </div>
                    </td>

                    {/* Flags */}
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-xs tabular-nums space-x-1.5">
                        {audit.critical_count > 0 && (
                          <span className="text-rose-400 font-bold">{audit.critical_count} Crit</span>
                        )}
                        {audit.high_count > 0 && (
                          <span className="text-orange-400 font-bold">{audit.high_count} High</span>
                        )}
                        {audit.medium_count > 0 && (
                          <span className="text-amber-400 font-bold">{audit.medium_count} Med</span>
                        )}
                        {audit.critical_count === 0 && audit.high_count === 0 && audit.medium_count === 0 && (
                          <span className="text-emerald-400 font-bold">0 Risky Flags</span>
                        )}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-slate-400 tabular-nums whitespace-nowrap">
                      {new Date(audit.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectAudit(audit.id)}
                          title="View Full Report"
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onCompareAudits(audit.id)}
                          title="Compare with Another Policy"
                          className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded transition-colors"
                        >
                          <Scale className="w-4 h-4" />
                        </button>

                        {deleteConfirmId === audit.id ? (
                          <div className="flex items-center gap-1 bg-rose-950 p-1 rounded border border-rose-800">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteAudit(audit.id);
                                setDeleteConfirmId(null);
                              }}
                              className="text-[10px] text-rose-300 font-bold px-1.5 hover:text-white"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(null)}
                              className="text-[10px] text-slate-400 hover:text-white"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(audit.id)}
                            title="Delete Record"
                            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
