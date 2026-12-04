import React, { useState } from 'react';
import { Dna, Plus, Sparkles, Trash2 } from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { PotentialDnaMap } from '../components/PotentialDnaMap';
import { useAuth } from '../context/AuthContext';

interface AiPotentialResult {
  potentialNarrative: string;
  emergingStrengths: string[];
  explorationZones: string[];
  evidenceGaps: string[];
  recommendedNextStep: string;
  suggestedProjects: Array<{
    title: string;
    rationale: string;
    skillsBuilt: string[];
  }>;
  disclaimer: string;
}

export default function PotentialDnaPage() {
  const { workspace, apiFetch, refreshWorkspace } = useAuth();
  const [interestName, setInterestName] = useState('');
  const [interestCategory, setInterestCategory] = useState('Engineering');
  const [learningPattern, setLearningPattern] = useState(
    workspace?.profile?.learningPattern || 'Project-based'
  );
  const [problemStyle, setProblemStyle] = useState(
    workspace?.profile?.problemSolvingStyle || ''
  );
  const [commStyle, setCommStyle] = useState(
    workspace?.profile?.communicationStyle || ''
  );
  const [currentFocus, setCurrentFocus] = useState(
    workspace?.profile?.currentFocus || ''
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiInsights, setAiInsights] = useState<AiPotentialResult | null>(() => {
    if (!workspace?.profile?.potentialDimensionsJson) return null;
    try {
      return JSON.parse(workspace.profile.potentialDimensionsJson) as AiPotentialResult;
    } catch {
      return null;
    }
  });

  if (!workspace) {
    return (
      <WorkspaceShell title="Potential DNA" breadcrumb="Discover / Potential DNA">
        <p className="text-sm text-slate-400">Loading Potential DNA...</p>
      </WorkspaceShell>
    );
  }

  const handleAddInterest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interestName.trim()) return;
    await apiFetch('/api/interests', {
      method: 'POST',
      body: JSON.stringify({
        name: interestName.trim(),
        category: interestCategory,
        intensity: 4,
      }),
    });
    setInterestName('');
    await refreshWorkspace();
  };

  const handleRemoveInterest = async (id: number) => {
    await apiFetch(`/api/interests/${id}`, { method: 'DELETE' });
    await refreshWorkspace();
  };

  const handleSaveDynamics = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await apiFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          learningPattern,
          problemSolvingStyle: problemStyle,
          communicationStyle: commStyle,
          currentFocus,
        }),
      });
      await refreshWorkspace();
    } finally {
      setSavingProfile(false);
    }
  };

  const handleGenerateAiInsights = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const result = await apiFetch<AiPotentialResult>('/api/ai/potential-insights', {
        method: 'POST',
      });
      setAiInsights(result);
      await refreshWorkspace();
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI synthesis.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <WorkspaceShell title="Potential DNA" breadcrumb="Discover / Potential DNA">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm text-slate-300 leading-relaxed">
              Your Potential DNA evolves automatically as you log skills, attach project proof, complete practice simulations, and refine your curiosity areas.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateAiInsights}
            disabled={aiLoading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>{aiLoading ? 'Synthesizing...' : 'Generate AI Potential Synthesis'}</span>
          </button>
        </div>

        {aiError && (
          <div className="rounded-xl bg-amber-950/40 border border-amber-500/40 p-4 text-xs text-amber-200">
            {aiError}
          </div>
        )}

        <PotentialDnaMap dimensions={workspace.dnaDimensions} />

        {/* AI Potential Insights Section */}
        {aiInsights && (
          <div className="vyora-surface-elevated rounded-2xl p-6 space-y-5 border-cyan-400/30">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-cyan-200 flex items-center gap-2">
                <Dna className="w-4 h-4" />
                Evidence-Based Potential Synthesis
              </h2>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {aiInsights.potentialNarrative}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 space-y-2">
                <h3 className="text-xs font-semibold text-cyan-300">Emerging Strengths</h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {aiInsights.emergingStrengths.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 space-y-2">
                <h3 className="text-xs font-semibold text-violet-300">Exploration Zones</h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {aiInsights.explorationZones.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 space-y-2">
                <h3 className="text-xs font-semibold text-amber-300">Evidence Gaps to Close</h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {aiInsights.evidenceGaps.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl bg-indigo-950/50 border border-indigo-700/40 p-4 space-y-2">
              <p className="text-xs font-semibold text-slate-100">
                Recommended Next Step: {aiInsights.recommendedNextStep}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {aiInsights.suggestedProjects.map((proj, i) => (
                  <div key={i} className="rounded-xl bg-slate-950/60 border border-slate-800 p-3.5">
                    <p className="text-xs font-semibold text-cyan-200">{proj.title}</p>
                    <p className="text-xs text-slate-300 mt-1">{proj.rationale}</p>
                    <p className="text-[11px] text-slate-400 mt-1.5">
                      Builds: {proj.skillsBuilt.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-slate-400">{aiInsights.disclaimer}</p>
          </div>
        )}

        {/* Interests & Cognitive Patterns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 vyora-surface rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-100">
              Curiosity & Interest Nodes
            </h2>
            <form onSubmit={handleAddInterest} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={interestName}
                onChange={(e) => setInterestName(e.target.value)}
                placeholder="Add a curiosity area..."
                className="flex-1 bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
              />
              <select
                value={interestCategory}
                onChange={(e) => setInterestCategory(e.target.value)}
                className="bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Data & AI">Data & AI</option>
                <option value="Security">Security</option>
                <option value="Strategy">Strategy</option>
                <option value="Leadership">Leadership</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-950 border border-cyan-400/40 text-xs font-medium text-cyan-200"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </form>

            {workspace.interests.length === 0 ? (
              <p className="text-xs text-slate-400">
                No interests added yet. Add topics you want to explore.
              </p>
            ) : (
              <div className="space-y-2">
                {workspace.interests.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl bg-slate-900/50 border border-slate-800 px-4 py-2.5"
                  >
                    <div>
                      <p className="text-sm text-slate-100">{item.name}</p>
                      <p className="text-xs text-slate-400">{item.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveInterest(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="p-1.5 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSaveDynamics}
            className="lg:col-span-6 vyora-surface rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-100">
              Learning & Problem-Solving Patterns
            </h2>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Learning Pattern</label>
              <select
                value={learningPattern}
                onChange={(e) => setLearningPattern(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
              >
                <option value="Project-based">Project-based</option>
                <option value="Visual & Spatial">Visual & Spatial</option>
                <option value="Analytical Deep-Dive">Analytical Deep-Dive</option>
                <option value="Peer Collaboration">Peer Collaboration</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Problem-Solving Approach
              </label>
              <input
                type="text"
                value={problemStyle}
                onChange={(e) => setProblemStyle(e.target.value)}
                placeholder="e.g., First-principles decomposition and rapid prototyping"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Communication Style
              </label>
              <input
                type="text"
                value={commStyle}
                onChange={(e) => setCommStyle(e.target.value)}
                placeholder="e.g., Concise architecture RFCs and visual diagrams"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Current Focus</label>
              <input
                type="text"
                value={currentFocus}
                onChange={(e) => setCurrentFocus(e.target.value)}
                placeholder="e.g., Shipping two end-to-end verified systems"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Update Learning Profile'}
            </button>
          </form>
        </div>
      </div>
    </WorkspaceShell>
  );
}
