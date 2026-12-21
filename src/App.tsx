import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroIntro } from './components/HeroIntro';
import { AuditInput } from './components/AuditInput';
import { AuditResultView } from './components/AuditResultView';
import { ComparisonView } from './components/ComparisonView';
import { AuditHistory } from './components/AuditHistory';
import { AnalyticsView } from './components/AnalyticsView';
import { MethodologyView } from './components/MethodologyView';
import { AuthModal } from './components/AuthModal';
import type { Audit, SamplePolicy, AuditStats, User } from './types';
import { AlertCircle, ShieldCheck } from 'lucide-react';

const AUTH_TOKEN_KEY = 'untrap_auth_token';

export default function App() {
  const [activeTab, setActiveTab] = useState<'studio' | 'compare' | 'history' | 'analytics' | 'methodology'>('studio');
  const [audits, setAudits] = useState<Audit[]>([]);
  const [currentAudit, setCurrentAudit] = useState<Audit | null>(null);
  const [samplePolicies, setSamplePolicies] = useState<SamplePolicy[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [appError, setAppError] = useState<string | null>(null);

  // Authentication State
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(AUTH_TOKEN_KEY));
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Comparison IDs
  const [compareId1, setCompareId1] = useState<number | undefined>(undefined);
  const [compareId2, setCompareId2] = useState<number | undefined>(undefined);

  // Helper for authorized headers
  const getAuthHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  // Restore user session on mount
  useEffect(() => {
    if (token) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.user) {
            setUser(data.user);
          } else {
            // Invalid/expired token
            localStorage.removeItem(AUTH_TOKEN_KEY);
            setToken(null);
            setUser(null);
          }
        })
        .catch(() => {
          localStorage.removeItem(AUTH_TOKEN_KEY);
          setToken(null);
          setUser(null);
        });
    }
  }, [token]);

  // Initial and reactive load of audits and stats
  useEffect(() => {
    fetchAudits();
    fetchStats();
    fetchSamples();
  }, [token]);

  const fetchAudits = async () => {
    try {
      const res = await fetch('/api/audits', {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.audits) {
        setAudits(data.audits);
        // If no current audit, set to the most recent one if available
        if (!currentAudit && data.audits.length > 0) {
          fetchAuditDetails(data.audits[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load audits:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats', {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const fetchSamples = async () => {
    try {
      const res = await fetch('/api/samples');
      const data = await res.json();
      if (res.ok && data.samples) {
        setSamplePolicies(data.samples);
      }
    } catch (err) {
      console.error('Failed to load samples:', err);
    }
  };

  const fetchAuditDetails = async (id: number) => {
    try {
      const res = await fetch(`/api/audits/${id}`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.audit) {
        setCurrentAudit(data.audit);
      }
    } catch (err) {
      console.error('Failed to fetch audit details:', err);
    }
  };

  const handleStartAudit = async (params: {
    text?: string;
    url?: string;
    serviceName?: string;
    documentType?: string;
  }) => {
    setIsLoading(true);
    setAppError(null);
    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(params),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to complete audit');
      }

      if (data.audit) {
        setCurrentAudit(data.audit);
        setActiveTab('studio');
        // Refresh audits list and stats
        fetchAudits();
        fetchStats();
      }
    } catch (err: any) {
      console.error('Audit failed:', err);
      setAppError(err.message || 'An error occurred during policy analysis.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAudit = async (id: number) => {
    await fetchAuditDetails(id);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompareWith = (auditId: number) => {
    setCompareId1(auditId);
    const other = audits.find((a) => a.id !== auditId);
    if (other) {
      setCompareId2(other.id);
    }
    setActiveTab('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteAudit = async (id: number) => {
    try {
      const res = await fetch(`/api/audits/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setAudits((prev) => prev.filter((a) => a.id !== id));
        if (currentAudit && currentAudit.id === id) {
          const remaining = audits.filter((a) => a.id !== id);
          if (remaining.length > 0) {
            fetchAuditDetails(remaining[0].id);
          } else {
            setCurrentAudit(null);
          }
        }
        fetchStats();
      } else {
        const data = await res.json();
        setAppError(data.error || 'Failed to delete audit.');
      }
    } catch (err: any) {
      console.error('Failed to delete audit:', err);
      setAppError(err.message || 'Failed to delete audit.');
    }
  };

  const handleNewAuditClick = () => {
    setActiveTab('studio');
    const inputElement = document.getElementById('audit-intake-form');
    if (inputElement) {
      inputElement.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAuthSuccess = (authenticatedUser: User, sessionToken: string) => {
    setUser(authenticatedUser);
    setToken(sessionToken);
    localStorage.setItem(AUTH_TOKEN_KEY, sessionToken);
    setIsAuthModalOpen(false);
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: getAuthHeaders(),
        });
      }
    } catch {
      // ignore
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem(AUTH_TOKEN_KEY);
      fetchAudits();
      fetchStats();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
      {/* Top Bar Contract Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewAuditClick={handleNewAuditClick}
        totalAuditsCount={audits.length}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Global Error Banner */}
        {appError && (
          <div className="p-4 bg-rose-950/50 border border-rose-800 rounded-xl flex items-start justify-between gap-3 text-xs sm:text-sm text-rose-300">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
              <span>{appError}</span>
            </div>
            <button
              onClick={() => setAppError(null)}
              className="text-rose-400 hover:text-white font-bold text-xs cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tab 1: Audit Studio */}
        {activeTab === 'studio' && (
          <div className="space-y-8">
            <HeroIntro
              onStartAuditClick={handleNewAuditClick}
              onViewFrameworkClick={() => {
                setActiveTab('methodology');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            <div id="audit-intake-form" className="scroll-mt-20">
              <AuditInput
                onStartAudit={handleStartAudit}
                isLoading={isLoading}
                samplePolicies={samplePolicies}
              />
            </div>

            {/* Display Current Audit Result */}
            {currentAudit ? (
              <AuditResultView
                audit={currentAudit}
                onCompareWith={handleCompareWith}
                onAuditDeleted={handleDeleteAudit}
                onNewAuditClick={handleNewAuditClick}
              />
            ) : (
              !isLoading && (
                <div className="p-12 text-center bg-slate-900/60 border border-slate-800 rounded-xl space-y-3">
                  <ShieldCheck className="w-12 h-12 text-amber-400/80 mx-auto" />
                  <h3 className="text-base font-bold text-white">No Policy Selected</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Paste an agreement above, enter a URL, or click one of the quick test policies (ApexStream, PulseNet, AuraPulse, or OpenTrust) to run an immediate audit.
                  </p>
                </div>
              )
            )}
          </div>
        )}

        {/* Tab 2: Comparative Policy Matrix */}
        {activeTab === 'compare' && (
          <ComparisonView
            audits={audits}
            initialAuditId1={compareId1}
            initialAuditId2={compareId2}
            onAuditSelect={handleSelectAudit}
          />
        )}

        {/* Tab 3: Traceable SQLite Audit Records */}
        {activeTab === 'history' && (
          <AuditHistory
            audits={audits}
            onSelectAudit={handleSelectAudit}
            onCompareAudits={handleCompareWith}
            onDeleteAudit={handleDeleteAudit}
            onNewAuditClick={handleNewAuditClick}
          />
        )}

        {/* Tab 4: Aggregate Risk Analytics */}
        {activeTab === 'analytics' && (
          <AnalyticsView
            stats={stats}
            audits={audits}
          />
        )}

        {/* Tab 5: Academic Framework & Supervisor Briefing */}
        {activeTab === 'methodology' && (
          <MethodologyView />
        )}
      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Quiet Academic / System Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400">UnTrap AI</span>
            <span aria-hidden="true">·</span>
            <span>Automated Legal Fine Print & Privacy Auditor</span>
            <span aria-hidden="true">·</span>
            <span>Academic Project</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Supervisor: Ms. Aarti Yadav</span>
            <span aria-hidden="true">·</span>
            <span>Grounded Verbatim Extraction</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
