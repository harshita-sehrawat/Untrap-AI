import React, { useState } from 'react';
import { 
  FileText, 
  Globe, 
  Sparkles, 
  AlertCircle, 
  Clock, 
  BookOpen, 
  ArrowRight,
  RotateCcw,
  ShieldAlert,
  Link2
} from 'lucide-react';
import type { SamplePolicy } from '../types';

interface AuditInputProps {
  onStartAudit: (params: { text?: string; url?: string; serviceName?: string; documentType?: string }) => void;
  isLoading: boolean;
  samplePolicies: SamplePolicy[];
}

export const AuditInput: React.FC<AuditInputProps> = ({
  onStartAudit,
  isLoading,
  samplePolicies,
}) => {
  const [mode, setMode] = useState<'text' | 'url'>('text');
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [documentType, setDocumentType] = useState('Terms of Service');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Word count and reading time calculation
  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
  const estReadingMinutes = wordCount > 0 ? (wordCount / 240).toFixed(1) : '0';

  const handleLoadSample = (sample: SamplePolicy) => {
    setMode('text');
    setText(sample.text);
    setServiceName(sample.serviceName);
    setDocumentType(sample.documentType);
    setErrorMessage(null);
  };

  const handleQuickUrl = (exampleUrl: string, sampleService: string) => {
    setMode('url');
    setUrl(exampleUrl);
    setServiceName(sampleService);
    setErrorMessage(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (mode === 'text') {
      if (!text || text.trim().length < 60) {
        setErrorMessage('Please paste at least 60 characters of the agreement text to allow an accurate legal audit.');
        return;
      }
      onStartAudit({
        text: text.trim(),
        serviceName: serviceName.trim() || undefined,
        documentType,
      });
    } else {
      if (!url || url.trim().length < 4) {
        setErrorMessage('Please provide a valid website URL (e.g., https://en.wikipedia.org/wiki/Wikipedia:Privacy_policy).');
        return;
      }
      onStartAudit({
        url: url.trim(),
        serviceName: serviceName.trim() || undefined,
        documentType,
      });
    }
  };

  const handleReset = () => {
    setText('');
    setUrl('');
    setServiceName('');
    setErrorMessage(null);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 sm:p-7 shadow-xl">
      {/* Header and intake mode selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Initiate Policy Audit
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Extract high-risk clauses, calculate severity grades, and enforce verbatim evidence.
          </p>
        </div>

        {/* Segmented input mode selector */}
        <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => { setMode('text'); setErrorMessage(null); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              mode === 'text'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Paste Fine Print</span>
          </button>
          <button
            type="button"
            onClick={() => { setMode('url'); setErrorMessage(null); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              mode === 'url'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Audit Website URL</span>
          </button>
        </div>
      </div>

      {/* Preset benchmark samples row */}
      <div className="py-4 border-b border-slate-800/60">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Quick-Load Verified Test Policies:
          </span>
          <span className="text-xs text-slate-500">Click any policy to test instantly</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {samplePolicies.map((sample) => {
            const gradeColor = 
              sample.expectedGrade === 'A' ? 'text-emerald-400 border-emerald-900/50 bg-emerald-950/20' :
              sample.expectedGrade === 'C' ? 'text-amber-400 border-amber-900/50 bg-amber-950/20' :
              sample.expectedGrade === 'D' ? 'text-orange-400 border-orange-900/50 bg-orange-950/20' :
              'text-rose-400 border-rose-900/50 bg-rose-950/20';

            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleLoadSample(sample)}
                disabled={isLoading}
                className="flex flex-col text-left p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/50 transition-all group disabled:opacity-50 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors truncate">
                    {sample.serviceName}
                  </span>
                  <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded border tabular-nums shrink-0 ${gradeColor}`}>
                    Grade {sample.expectedGrade}
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-snug">
                  {sample.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Area */}
      <form onSubmit={handleSubmit} className="pt-4 space-y-4">
        {/* Optional Metadata Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Service or Platform Name <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="e.g., Netflix, TikTok, Zoom, or Startup Inc."
              disabled={isLoading}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Document Category
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              disabled={isLoading}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-400 transition-colors"
            >
              <option value="Terms of Service">Terms of Service (ToS)</option>
              <option value="Privacy Policy">Privacy Policy</option>
              <option value="End User License Agreement (EULA)">End User License Agreement (EULA)</option>
              <option value="Subscription & Billing Terms">Subscription & Billing Terms</option>
              <option value="Cookie & Tracking Policy">Cookie & Tracking Policy</option>
            </select>
          </div>
        </div>

        {/* Input depending on mode */}
        {mode === 'text' ? (
          <div>
            <div className="flex items-center justify-between mb-1 text-xs">
              <label className="font-medium text-slate-300">
                Legal Contract Text
              </label>
              <div className="flex items-center gap-3 text-slate-400 tabular-nums">
                <span>{wordCount.toLocaleString()} words</span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>~{estReadingMinutes} min manual read</span>
                </span>
              </div>
            </div>
            <textarea
              rows={9}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste raw Terms of Service, Privacy Policy, or fine print here... UnTrap AI will parse clauses, extract exact verbatim evidence, and detect arbitration, class waivers, and auto-renewals."
              disabled={isLoading}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 font-mono placeholder:font-sans placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors resize-y leading-relaxed"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Website Policy URL
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/terms, https://example.com/privacy, or root domain"
                  disabled={isLoading}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
                />
                <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
              <p className="text-xs text-slate-400 mt-1.5">
                Our automated scraper visits the page, strips cookie banners and ads, traverses to terms if on a homepage, and extracts the core contract body.
              </p>
            </div>

            {/* Quick URL test pills */}
            <div className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-lg space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                Quick-Test Live Public Policy URLs:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickUrl('https://en.wikipedia.org/wiki/Wikipedia:Privacy_policy', 'Wikipedia')}
                  className="px-2.5 py-1 text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-300 hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Link2 className="w-3 h-3" />
                  <span>Wikipedia Privacy Policy</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickUrl('https://policies.google.com/terms', 'Google')}
                  className="px-2.5 py-1 text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-300 hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Link2 className="w-3 h-3" />
                  <span>Google Terms of Service</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickUrl('https://github.com/site/terms', 'GitHub')}
                  className="px-2.5 py-1 text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-300 hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Link2 className="w-3 h-3" />
                  <span>GitHub Terms of Service</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Error notification banner */}
        {errorMessage && (
          <div className="p-3 bg-rose-950/40 border border-rose-900/60 rounded-lg flex items-start gap-2.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Action button row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>Automated guardrail: Verbatim quote extraction ensures zero hallucinations.</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {(text || url || serviceName) && (
              <button
                type="button"
                onClick={handleReset}
                disabled={isLoading}
                className="px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 rounded-lg shadow-sm shadow-amber-500/20 transition-all cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>{mode === 'url' ? 'Scraping & Auditing...' : 'Auditing Clauses...'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'url' ? 'Scrape & Audit Policy' : 'Run Audit Analysis'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
