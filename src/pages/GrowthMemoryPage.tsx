import React, { useState } from 'react';
import { Activity, Award, Plus } from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';

export default function GrowthMemoryPage() {
  const { workspace, apiFetch, refreshWorkspace } = useAuth();
  const [stageFilter, setStageFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [stage, setStage] = useState('Evolve');
  const [saving, setSaving] = useState(false);

  if (!workspace) {
    return (
      <WorkspaceShell title="Growth Memory" breadcrumb="Evolve / Growth Memory">
        <p className="text-sm text-slate-400">Loading timeline...</p>
      </WorkspaceShell>
    );
  }

  const events =
    stageFilter === 'All'
      ? workspace.growthEvents
      : workspace.growthEvents.filter((e) => e.stage === stageFilter);

  const handleAddReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSaving(true);
    try {
      await apiFetch('/api/growth-events', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          stage,
        }),
      });
      setTitle('');
      setDescription('');
      await refreshWorkspace();
    } finally {
      setSaving(false);
    }
  };

  return (
    <WorkspaceShell title="Growth Memory" breadcrumb="Evolve / Growth Memory">
      <div className="space-y-8">
        <form
          onSubmit={handleAddReflection}
          className="vyora-surface rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyan-300" />
            Record a Learning Reflection or Milestone
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Milestone or key insight"
              className="sm:col-span-2 bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            >
              <option value="Discover">Discover</option>
              <option value="Develop">Develop</option>
              <option value="Demonstrate">Demonstrate</option>
              <option value="Connect">Connect</option>
              <option value="Evolve">Evolve</option>
            </select>
          </div>
          <textarea
            rows={2}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What changed in how you approach problems, what improved, and what remains to explore?"
            className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300"
          >
            {saving ? 'Recording...' : 'Save to Growth Memory'}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900/80 border border-slate-800 rounded-xl w-fit">
          {['All', 'Discover', 'Develop', 'Demonstrate', 'Connect', 'Evolve'].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  stageFilter === st
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 vyora-surface rounded-2xl p-6 space-y-5">
            <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-300" />
              Longitudinal Growth Timeline
            </h2>

            {events.length === 0 ? (
              <p className="text-sm text-slate-400">
                No milestones recorded in this stage yet. Actions across VYORA automatically build your Growth Memory.
              </p>
            ) : (
              <div className="space-y-4">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-cyan-300 font-medium">{ev.stage}</span>
                      <span className="font-mono-tabular text-slate-400">
                        {new Date(ev.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-100">{ev.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 vyora-surface rounded-2xl p-6 space-y-4 h-fit">
            <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <Award className="w-4 h-4 text-violet-300" />
              Earned Milestones
            </h2>
            {workspace.achievements.length === 0 ? (
              <p className="text-xs text-slate-400">
                Milestones unlock as you attach real skill evidence and finish goals.
              </p>
            ) : (
              <div className="space-y-3">
                {workspace.achievements.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl bg-indigo-950/50 border border-violet-500/30 p-3.5"
                  >
                    <p className="text-xs font-semibold text-violet-200">{a.title}</p>
                    <p className="text-xs text-slate-300 mt-1">{a.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
