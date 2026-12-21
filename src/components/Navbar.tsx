import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  LogOut, 
  LogIn 
} from 'lucide-react';
import type { User } from '../types';
import logoMarkImg from '../assets/images/untrap_logo_mark_1795266896001.jpg';

interface NavbarProps {
  activeTab: 'studio' | 'compare' | 'history' | 'analytics' | 'methodology';
  setActiveTab: (tab: 'studio' | 'compare' | 'history' | 'analytics' | 'methodology') => void;
  onNewAuditClick: () => void;
  totalAuditsCount?: number;
  user: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onNewAuditClick,
  totalAuditsCount,
  user,
  onOpenAuth,
  onLogout,
}) => {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark + Custom Emblem */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className="flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer whitespace-nowrap shrink-0"
          >
            <div className="w-9 h-9 rounded-lg overflow-hidden border border-amber-500/40 bg-slate-900 flex items-center justify-center shadow-sm shadow-amber-500/15 group-hover:scale-105 transition-transform shrink-0">
              {!logoError ? (
                <img
                  src={logoMarkImg}
                  alt="UnTrap AI Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ShieldCheck className="w-5 h-5 text-amber-400" />
              )}
            </div>
            <span className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
              UnTrap AI
            </span>
          </button>
        </div>

        {/* Zone 2: Nav Links (5 single-line clean tabs) */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className={`px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'studio'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            Audit Studio
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('compare')}
            className={`px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'compare'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            Comparison Matrix
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <span>Traceable Records</span>
            {totalAuditsCount !== undefined && totalAuditsCount > 0 && (
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                ({totalAuditsCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            Risk Analytics
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('methodology')}
            className={`px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'methodology'
                ? 'bg-slate-800 text-amber-300 shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            Academic Framework
          </button>
        </nav>

        {/* Zone 3: User Status & Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          {user ? (
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg py-1 px-2.5">
              <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-xs font-bold font-mono">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-200 leading-tight max-w-[110px] truncate">
                  {user.name}
                </span>
                <span className="text-[10px] text-slate-500 leading-tight max-w-[110px] truncate">
                  {user.email}
                </span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Log Out"
                className="p-1 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer ml-1"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 text-amber-400" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNewAuditClick}
            className="flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm shadow-amber-500/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Audit</span>
          </button>
        </div>
      </div>
    </header>
  );
};
