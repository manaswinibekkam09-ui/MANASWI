import { useState } from 'react';
import { Bookmark, ExternalLink, Sparkles } from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { OpportunityItem } from '../types/vyora';

function parseArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface RelevanceAnalysis {
  alignmentSummary: string;
  matchedSkills: string[];
  gapsToClose: string[];
  preparationAction: string;
}

export default function OpportunitiesPage() {
  const { workspace, catalog, catalogLoading, apiFetch, refreshWorkspace } = useAuth();
  const [typeFilter, setTypeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [analysisMap, setAnalysisMap] = useState<Record<number, RelevanceAnalysis>>({});
  const [loadingAnalysisId, setLoadingAnalysisId] = useState<number | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const opportunities = catalog?.opportunities ?? [];
  const types = ['All', ...Array.from(new Set(opportunities.map((o) => o.opportunityType)))];

  const userSkills = new Set(
    (workspace?.skills ?? []).map((s) => s.name.toLowerCase())
  );

  const filtered = opportunities.filter((opp) => {
    const matchesType = typeFilter === 'All' || opp.opportunityType === typeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      opp.title.toLowerCase().includes(q) ||
      opp.organization.toLowerCase().includes(q) ||
      opp.description.toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  const handleSaveStatus = async (opp: OpportunityItem, status: string) => {
    await apiFetch('/api/opportunities/save', {
      method: 'POST',
      body: JSON.stringify({ opportunityId: opp.id, status }),
    });
    await refreshWorkspace();
  };

  const handleExplainRelevance = async (oppId: number) => {
    setLoadingAnalysisId(oppId);
    setAiError(null);
    try {
      const result = await apiFetch<RelevanceAnalysis>('/api/ai/opportunity-relevance', {
        method: 'POST',
        body: JSON.stringify({ opportunityId: oppId }),
      });
      setAnalysisMap((prev) => ({ ...prev, [oppId]: result }));
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Unable to analyze opportunity relevance.'
      );
    } finally {
      setLoadingAnalysisId(null);
    }
  };

  return (
    <WorkspaceShell
      title="Opportunity Intelligence"
      breadcrumb="Connect / Opportunity Intelligence"
    >
      <div className="space-y-6">
        <div className="rounded-xl bg-slate-900/70 border border-slate-800 px-4 py-3 text-xs text-slate-300">
          Every listing displays its verification status, eligibility, deadline notes, and official source link. Sample reference listings link directly to public program portals—always verify current cycle details externally.
        </div>

        {aiError && (
          <div className="rounded-xl bg-amber-950/40 border border-amber-500/40 p-3.5 text-xs text-amber-200">
            {aiError}
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900/80 border border-slate-800 rounded-xl">
            {types.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter opportunities..."
            className="w-full md:w-64 bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100"
          />
        </div>

        {catalogLoading ? (
          <p className="text-sm text-slate-400">Loading opportunities...</p>
        ) : filtered.length === 0 ? (
          <div className="vyora-surface rounded-2xl p-6 text-sm text-slate-400">
            No opportunities match your current filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((opp) => {
              const reqSkills = parseArray(opp.requiredSkillsJson);
              const matchedCount = reqSkills.filter((s) =>
                userSkills.has(s.toLowerCase())
              ).length;
              const savedEntry = workspace?.savedOpportunities.find(
                (s) => s.opportunityId === opp.id
              );
              const analysis = analysisMap[opp.id];

              return (
                <div
                  key={opp.id}
                  className="vyora-surface rounded-2xl p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span>
                        {opp.opportunityType} ·{' '}
                        {opp.isSampleData
                          ? 'Sample Reference'
                          : opp.verificationStatus.replace('_', ' ')}
                      </span>
                      <span className="font-mono-tabular text-cyan-300">
                        {matchedCount}/{reqSkills.length} skill overlap
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-semibold text-slate-100">
                        {opp.title}
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">{opp.organization}</p>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {opp.description}
                    </p>

                    <div className="space-y-1 text-xs text-slate-400 pt-1">
                      <p>
                        <span className="text-slate-200">Focus skills:</span>{' '}
                        {reqSkills.join(' · ')}
                      </p>
                      <p>
                        <span className="text-slate-200">Eligibility:</span>{' '}
                        {opp.eligibility}
                      </p>
                      <p>
                        <span className="text-slate-200">Timeline:</span>{' '}
                        {opp.deadline || 'Verify on official portal'}
                      </p>
                    </div>

                    {analysis && (
                      <div className="rounded-xl bg-indigo-950/60 border border-cyan-400/30 p-3.5 space-y-1.5 text-xs">
                        <p className="font-medium text-cyan-200">
                          AI Relevance Analysis (Advisory)
                        </p>
                        <p className="text-slate-200">{analysis.alignmentSummary}</p>
                        {analysis.gapsToClose.length > 0 && (
                          <p className="text-amber-200">
                            Gaps to close: {analysis.gapsToClose.join(', ')}
                          </p>
                        )}
                        <p className="text-slate-300">
                          Prep step: {analysis.preparationAction}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {workspace && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleSaveStatus(
                                opp,
                                savedEntry ? 'preparing' : 'saved'
                              )
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
                              savedEntry
                                ? 'bg-indigo-950 border-cyan-400/50 text-cyan-200'
                                : 'bg-slate-900 border-slate-700 text-slate-300'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                            {savedEntry ? savedEntry.status : 'Save'}
                          </button>

                          <button
                            type="button"
                            disabled={loadingAnalysisId === opp.id}
                            onClick={() => handleExplainRelevance(opp.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 hover:border-cyan-400/50"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                            {loadingAnalysisId === opp.id
                              ? 'Analyzing...'
                              : 'Why Relevant?'}
                          </button>
                        </>
                      )}
                    </div>

                    <a
                      href={opp.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:underline"
                    >
                      Source Portal
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
