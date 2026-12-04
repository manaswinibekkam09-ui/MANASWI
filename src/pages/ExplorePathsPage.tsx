import { useState } from 'react';
import { Bookmark, Check, Columns2, Compass } from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { CareerPathway } from '../types/vyora';

function parseJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ExplorePathsPage() {
  const { workspace, catalog, catalogLoading, apiFetch, refreshWorkspace } = useAuth();
  const [clusterFilter, setClusterFilter] = useState('All');
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [activePathwayId, setActivePathwayId] = useState<number | null>(null);

  const pathways = catalog?.pathways ?? [];
  const clusters = ['All', ...Array.from(new Set(pathways.map((p) => p.cluster)))];

  const filtered =
    clusterFilter === 'All'
      ? pathways
      : pathways.filter((p) => p.cluster === clusterFilter);

  const selectedPathway =
    pathways.find((p) => p.id === activePathwayId) || filtered[0] || null;

  const userSkillMap = new Map(
    (workspace?.skills ?? []).map((s) => [s.name.toLowerCase(), s.verificationTier])
  );

  const toggleCompare = (id: number) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : prev.length >= 2
        ? [prev[1], id]
        : [...prev, id]
    );
  };

  const toggleSavePathway = async (pathway: CareerPathway) => {
    const isSaved = workspace?.savedPathways.some((s) => s.pathwayId === pathway.id);
    if (isSaved) {
      await apiFetch(`/api/pathways/save/${pathway.id}`, { method: 'DELETE' });
    } else {
      await apiFetch('/api/pathways/save', {
        method: 'POST',
        body: JSON.stringify({ pathwayId: pathway.id }),
      });
    }
    await refreshWorkspace();
  };

  const comparedPathways = pathways.filter((p) => compareIds.includes(p.id));

  return (
    <WorkspaceShell
      title="Future Path Explorer"
      breadcrumb="Develop / Future Path Explorer"
    >
      <div className="space-y-8">
        {/* Cluster Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-900/80 border border-slate-800 rounded-xl">
            {clusters.map((cluster) => (
              <button
                key={cluster}
                type="button"
                onClick={() => setClusterFilter(cluster)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  clusterFilter === cluster
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                {cluster}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-400">
            Select up to 2 journeys to compare side by side ({compareIds.length}/2 selected)
          </p>
        </div>

        {/* Comparison Drawer */}
        {comparedPathways.length === 2 && (
          <div className="vyora-surface-elevated rounded-2xl p-6 space-y-4 border-violet-400/30">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-violet-200 flex items-center gap-2">
                <Columns2 className="w-4 h-4" />
                Side-by-Side Pathway Comparison
              </h2>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Clear comparison
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {comparedPathways.map((p) => {
                const reqSkills = parseJsonArray(p.requiredSkillsJson);
                const routes = parseJsonArray(p.progressionRoutesJson);
                return (
                  <div key={p.id} className="rounded-xl bg-slate-900/60 border border-slate-800 p-5 space-y-3">
                    <div>
                      <p className="text-xs text-cyan-300">{p.cluster}</p>
                      <h3 className="text-base font-semibold text-slate-100 mt-0.5">
                        {p.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-300">{p.overview}</p>
                    <div>
                      <p className="text-xs font-medium text-slate-200 mb-1">Required Skills</p>
                      <p className="text-xs text-slate-400">{reqSkills.join(' · ')}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-200 mb-1">Progression Route</p>
                      <p className="text-xs text-cyan-300">{routes.join(' → ')}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-200 mb-1">Industry Shift</p>
                      <p className="text-xs text-slate-400">{p.industryTrends}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {catalogLoading ? (
          <p className="text-sm text-slate-400">Loading career pathways...</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Pathway List */}
            <div className="lg:col-span-5 space-y-3">
              {filtered.map((pathway) => {
                const isSelected = selectedPathway?.id === pathway.id;
                const isCompared = compareIds.includes(pathway.id);
                const isSaved = workspace?.savedPathways.some(
                  (s) => s.pathwayId === pathway.id
                );

                return (
                  <div
                    key={pathway.id}
                    className={`rounded-2xl p-5 border transition-colors ${
                      isSelected
                        ? 'bg-indigo-950/80 border-cyan-400/50'
                        : 'vyora-surface hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActivePathwayId(pathway.id)}
                      className="w-full text-left space-y-1.5"
                    >
                      <p className="text-xs text-cyan-300">{pathway.cluster}</p>
                      <h3 className="text-base font-semibold text-slate-100">
                        {pathway.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {pathway.overview}
                      </p>
                    </button>

                    <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => toggleCompare(pathway.id)}
                        className={`text-xs font-medium inline-flex items-center gap-1.5 ${
                          isCompared ? 'text-violet-300' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Columns2 className="w-3.5 h-3.5" />
                        {isCompared ? 'Selected to Compare' : 'Compare'}
                      </button>

                      {workspace && (
                        <button
                          type="button"
                          onClick={() => toggleSavePathway(pathway)}
                          className={`text-xs font-medium inline-flex items-center gap-1.5 ${
                            isSaved ? 'text-cyan-300' : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          {isSaved ? 'Saved' : 'Save Journey'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pathway Detail View */}
            {selectedPathway && (
              <div className="lg:col-span-7 vyora-surface rounded-2xl p-7 space-y-6">
                <div className="space-y-2 pb-4 border-b border-slate-800">
                  <p className="text-xs font-medium text-cyan-300 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    {selectedPathway.cluster}
                  </p>
                  <h2 className="text-2xl font-bold text-slate-50">
                    {selectedPathway.title}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {selectedPathway.overview}
                  </p>
                </div>

                {/* Required Skills vs User Proof Status */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-100">
                    Required Capabilities & Your Current Proof Status
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {parseJsonArray(selectedPathway.requiredSkillsJson).map((skill) => {
                      const tier = userSkillMap.get(skill.toLowerCase());
                      return (
                        <div
                          key={skill}
                          className="rounded-xl bg-slate-900/60 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2"
                        >
                          <span className="text-xs font-medium text-slate-200">
                            {skill}
                          </span>
                          <span
                            className={`text-[11px] font-mono-tabular ${
                              tier === 'demonstrated' || tier === 'verified'
                                ? 'text-cyan-300'
                                : tier === 'self_reported'
                                ? 'text-amber-300'
                                : 'text-slate-500'
                            }`}
                          >
                            {tier ? tier.replace('_', ' ') : 'Gap'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-slate-100">
                      Recommended Learning Activities
                    </h3>
                    <ul className="space-y-2 text-xs text-slate-300">
                      {parseJsonArray(selectedPathway.learningActivitiesJson).map((a, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-slate-100">
                      Practical Project Suggestions
                    </h3>
                    <ul className="space-y-2 text-xs text-slate-300">
                      {parseJsonArray(selectedPathway.projectSuggestionsJson).map((proj, i) => (
                        <li key={i} className="rounded-xl bg-slate-900/50 border border-slate-800 p-3">
                          {proj}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-800">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-200">
                      Progression Routes
                    </h3>
                    <p className="text-xs text-cyan-300 mt-1">
                      {parseJsonArray(selectedPathway.progressionRoutesJson).join('  →  ')}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-200">
                      Experience Expectations
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {selectedPathway.experienceNotes}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-200">
                      Industry Trends
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {selectedPathway.industryTrends}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
