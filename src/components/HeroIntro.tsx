import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, BookOpen, ChevronUp, ChevronDown, ShieldCheck } from 'lucide-react';
import logoMarkImg from '../assets/images/untrap_logo_mark_1795266896001.jpg';
import introGraphicImg from '../assets/images/untrap_intro_graphic_1795266896523.jpg';

interface HeroIntroProps {
  onStartAuditClick: () => void;
  onViewFrameworkClick: () => void;
}

export const HeroIntro: React.FC<HeroIntroProps> = ({
  onStartAuditClick,
  onViewFrameworkClick,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [graphicError, setGraphicError] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  if (isCollapsed) {
    return (
      <div className="flex items-center justify-between gap-4 px-5 py-3 bg-slate-900/80 border border-slate-800 rounded-xl">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-md overflow-hidden border border-amber-500/30 bg-slate-950 shrink-0 flex items-center justify-center">
            {!logoError ? (
              <img
                src={logoMarkImg}
                alt="UnTrap AI Logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <ShieldCheck className="w-4 h-4 text-amber-400" />
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-300 truncate">
            <span className="font-semibold text-white">UnTrap AI</span>
            <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
            <span>Automated fine print auditing with verbatim evidence and A–F grading</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCollapsed(false)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Show Intro</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="UnTrap AI Introduction"
      className="relative bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
    >
      {/* Subtle architectural grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(148 163 184) 1px, transparent 1px), linear-gradient(to bottom, rgb(148 163 184) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Collapse Toggle */}
      <div className="relative z-10 flex items-center justify-between px-6 sm:px-8 pt-5 pb-1">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-amber-400 tracking-wide">UnTrap AI</span>
          <span aria-hidden="true">·</span>
          <span>Automated Terms &amp; Privacy Auditor</span>
        </div>

        <button
          type="button"
          onClick={() => setIsCollapsed(true)}
          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Hide Intro</span>
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main 2-Column Editorial Hero Split */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch px-6 sm:px-8 py-6 sm:py-8">
        {/* Left Column: Brand Lockup, Headline, Value Prop & Actions */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex flex-col justify-center space-y-5"
        >
          {/* Animated Logo Emblem + Title */}
          <div className="flex items-center gap-4">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-amber-500/40 bg-slate-950 shadow-lg shadow-amber-500/10 shrink-0 flex items-center justify-center"
            >
              {!logoError ? (
                <img
                  src={logoMarkImg}
                  alt="UnTrap AI Brand Emblem — Golden shield breaking trap chains"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ShieldCheck className="w-9 h-9 text-amber-400" />
              )}
            </motion.div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-amber-400 tracking-wide">
                Consumer Legal Protection
              </p>
              <h1
                className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Stop clicking &ldquo;I Agree&rdquo; blindly.
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-[62ch]">
            Over 97% of consumers skip dense 10,000-word contracts that hide forced binding
            arbitration, class-action waivers, and covert billing. UnTrap AI audits fine print
            in seconds using grounded verbatim evidence and a standardized A–F safety scale.
          </p>

          {/* Unboxed Metadata Line */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 tabular-nums">
            <span>30–45 min manual review replaced</span>
            <span aria-hidden="true">·</span>
            <span>Exact verbatim clause quotes</span>
            <span aria-hidden="true">·</span>
            <span>0–100 severity scoring</span>
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartAuditClick}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm shadow-amber-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start Policy Audit</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onViewFrameworkClick}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 hover:text-white bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Academic Framework</span>
            </button>
          </div>
        </motion.div>

        {/* Right Column: Animated Isometric Graphic Showcase */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex"
        >
          <div className="relative w-full min-h-[240px] sm:min-h-[290px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center group">
            {!graphicError ? (
              <img
                src={introGraphicImg}
                alt="UnTrap AI Contract Scanner Illustration"
                referrerPolicy="no-referrer"
                onError={() => setGraphicError(true)}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-950 to-amber-950/30 flex flex-col items-center justify-center p-6 text-center">
                <ShieldCheck className="w-14 h-14 text-amber-400 mb-3" />
                <span className="text-sm font-semibold text-white">UnTrap AI Clause Scanner</span>
              </div>
            )}

            {/* Measured contrast scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent"
            />

            {/* Smooth Compositor-Only Laser Scanner Sweep */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ y: '-10%', opacity: 0 }}
                animate={{
                  y: ['0%', '360%', '0%'],
                  opacity: [0, 0.85, 0.85, 0],
                }}
                transition={{
                  duration: 5.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-transparent via-amber-400/25 to-transparent border-b border-amber-400/70"
              />
            )}

            {/* Bottom Caption Overlay */}
            <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 flex items-end justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-amber-300">
                  Real-Time Clause Grounding
                </p>
                <p className="text-xs text-slate-300">
                  Extracts exact contract quotes into severity-weighted A–F scorecards
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-white tabular-nums shrink-0">
                0–100 Scale
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom 3-Column Process Strip */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 border-t border-slate-800/80 divide-y md:divide-y-0 md:divide-x divide-slate-800/80 bg-slate-950/50">
        <div className="px-6 py-4 space-y-1">
          <h2 className="text-xs font-semibold text-amber-400">
            01. Paste Text or Scrape URL
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Auto-discovers terms pages, strips cookie banners, and measures manual reading time saved.
          </p>
        </div>

        <div className="px-6 py-4 space-y-1">
          <h2 className="text-xs font-semibold text-amber-400">
            02. Verbatim Quote Evidence
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Strict JSON schemas guarantee every red flag cites exact unedited contract text.
          </p>
        </div>

        <div className="px-6 py-4 space-y-1">
          <h2 className="text-xs font-semibold text-amber-400">
            03. Traceable SQLite Records
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Compares agreements side-by-side and isolates audit histories per registered user.
          </p>
        </div>
      </div>
    </section>
  );
};
