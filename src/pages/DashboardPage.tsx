import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  FolderGit2,
  Plus,
  Radar,
  Target,
  Terminal,
} from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { PotentialDnaMap } from '../components/PotentialDnaMap';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { workspace, workspaceLoading, workspaceError, catalog, apiFetch, refreshWorkspace } =
    useAuth();
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalArea, setNewGoalArea] = useState('Skill Proof');
  const [savingGoal, setSavingGoal] = useState(false);

  if (workspaceLoading || !workspace) {
    return (
      <WorkspaceShell title="Personal Development Dashboard" breadcrumb="Workspace / Dashboard">
        <div className="space-y-6">
          {workspaceError ? (
            <div className="vyora-surface rounded-2xl p-6 border-rose-500/40 text-sm text-rose-200">
              {workspaceError}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-24 rounded-2xl bg-slate-900/60 animate-pulse" />
              ))}
            </div>
          )}
        </div>
      </WorkspaceShell>
    );
  }

  const demonstratedCount = workspace.skills.filter(
    (s) => s.verificationTier === 'demonstrated'
  ).length;
  const verifiedCount = workspace.skills.filter(
    (s) => s.verificationTier === 'verified'
  ).length;
  const selfReportedCount = workspace.skills.filter(
    (s) => s.verificationTier === 'self_reported'
  ).length;

  // Deterministic, evidence-based recommended next action
  let nextAction = {
    title: 'Add your first capability and attach a work sample',
    description:
      'Start by logging a skill in the Skill Proof Engine and linking a project or coding exercise.',
    to: '/skills',
    cta: 'Open Skill Proof Engine',
  };
  if (workspace.skills.length > 0 && workspace.skillEvidence.length === 0) {
    nextAction = {
      title: `Back up "${workspace.skills[0].name}" with real evidence`,
      description:
        'Your skills are currently self-reported. Attach a repository, case study, or code snippet to elevate them to Demonstrated.',
      to: '/skills',
      cta: 'Attach Skill Evidence',
    };
  } else if (workspace.challengeSubmissions.length === 0) {
    nextAction = {
      title: 'Complete a Simulated Practice Assignment',
      description:
        'Test your applied reasoning in the Experience Simulator and receive structured rubric feedback.',
      to: '/simulator',
      cta: 'Open Experience Simulator',
    };
  } else if (workspace.savedPathways.length === 0) {
    nextAction = {
      title: 'Compare Future Career Journeys',
      description:
        'Benchmark your demonstrated skills against curated career pathways and surface real gaps.',
      to: '/explore',
      cta: 'Explore Pathways',
    };
  } else {
    nextAction = {
      title: 'Refresh your AI Potential DNA synthesis',
      description:
        'Review updated exploration zones and project suggestions grounded in your latest work samples.',
      to: '/potential',
      cta: 'Inspect Potential DNA',
    };
  }

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    setSavingGoal(true);
    try {
      await apiFetch('/api/goals', {
        method: 'POST',
        body: JSON.stringify({ title: newGoalTitle.trim(), targetArea: newGoalArea }),
      });
      setNewGoalTitle('');
      await refreshWorkspace();
    } finally {
      setSavingGoal(false);
    }
  };

  const handleGoalProgress = async (goalId: number, progressPct: number) => {
    await apiFetch(`/api/goals/${goalId}`, {
      method: 'PATCH',
      body: JSON.stringify({ progressPct }),
    });
    await refreshWorkspace();
  };

  const recommendedOpps = (catalog?.opportunities ?? []).slice(0, 3);
  const activeChallenges = (catalog?.challenges ?? []).slice(0, 2);

  return (
    <WorkspaceShell
      title={`Welcome back, ${workspace.user.displayName}`}
      breadcrumb="VYORA / Personal Development Dashboard"
    >
      <div className="space-y-8">
        {/* Top Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="vyora-surface rounded-2xl p-5">
            <p className="text-xs text-slate-400">Demonstrated & Verified Skills</p>
            <p className="text-2xl font-bold font-mono-tabular text-cyan-300 mt-1">
              {demonstratedCount + verifiedCount}
              <span className="text-sm font-normal text-slate-400">
                {' '}
                / {workspace.skills.length}
              </span>
            </p>
          </div>
          <div className="vyora-surface rounded-2xl p-5">
            <p className="text-xs text-slate-400">Work Evidence Items</p>
            <p className="text-2xl font-bold font-mono-tabular text-slate-100 mt-1">
              {workspace.skillEvidence.length}
            </p>
          </div>
          <div className="vyora-surface rounded-2xl p-5">
            <p className="text-xs text-slate-400">Practice Simulations</p>
            <p className="text-2xl font-bold font-mono-tabular text-violet-300 mt-1">
              {workspace.challengeSubmissions.length}
            </p>
          </div>
          <div className="vyora-surface rounded-2xl p-5">
            <p className="text-xs text-slate-400">Active Projects</p>
            <p className="text-2xl font-bold font-mono-tabular text-slate-100 mt-1">
              {workspace.projects.length}
            </p>
          </div>
        </div>

        {/* Recommended Next Action */}
        <div className="vyora-surface-elevated rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 border-cyan-500/30">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-cyan-300">Recommended Next Action</p>
            <h2 className="text-lg font-semibold text-slate-100">{nextAction.title}</h2>
            <p className="text-sm text-slate-300 max-w-2xl">{nextAction.description}</p>
          </div>
          <Link
            to={nextAction.to}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{nextAction.cta}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Potential DNA Visualization */}
        <PotentialDnaMap dimensions={workspace.dnaDimensions} />

        {/* Two-column Operational Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Current Development Goals */}
          <div className="lg:col-span-6 vyora-surface rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan-300" />
                Current Development Goals
              </h2>
              <span className="text-xs font-mono-tabular text-slate-400">
                {workspace.learningGoals.length} active
              </span>
            </div>

            <form onSubmit={handleAddGoal} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
                placeholder="Add a concrete learning goal..."
                className="flex-1 bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
              />
              <select
                value={newGoalArea}
                onChange={(e) => setNewGoalArea(e.target.value)}
                aria-label="Goal target area"
                className="bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                <option value="Skill Proof">Skill Proof</option>
                <option value="Architecture">Architecture</option>
                <option value="Design">Design</option>
                <option value="Strategy">Strategy</option>
              </select>
              <button
                type="submit"
                disabled={savingGoal || !newGoalTitle.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-950 border border-cyan-400/40 text-xs font-medium text-cyan-200 hover:bg-indigo-900 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </form>

            {workspace.learningGoals.length === 0 ? (
              <div className="rounded-xl bg-slate-900/40 border border-slate-800/80 p-5 text-sm text-slate-400">
                No development goals logged yet. Add your first measurable goal above to track progress.
              </div>
            ) : (
              <div className="space-y-3">
                {workspace.learningGoals.map((goal) => (
                  <div
                    key={goal.id}
                    className="rounded-xl bg-slate-900/50 border border-slate-800 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-100">{goal.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {goal.targetArea} · {goal.status.replace('_', ' ')}
                        </p>
                      </div>
                      <span className="text-xs font-mono-tabular text-cyan-300">
                        {goal.progressPct}%
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={25}
                        value={goal.progressPct}
                        aria-label={`Progress for ${goal.title}`}
                        onChange={(e) =>
                          handleGoalProgress(goal.id, Number(e.target.value))
                        }
                        className="flex-1 accent-cyan-400"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Skill Evidence Overview */}
          <div className="lg:col-span-6 vyora-surface rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Award className="w-4 h-4 text-violet-300" />
                Skill Evidence Overview
              </h2>
              <Link to="/skills" className="text-xs text-cyan-300 hover:underline">
                Manage Proof
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-3">
                <p className="text-lg font-bold font-mono-tabular text-slate-300">
                  {selfReportedCount}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Self-Reported</p>
              </div>
              <div className="rounded-xl bg-slate-900/60 border border-cyan-500/30 p-3">
                <p className="text-lg font-bold font-mono-tabular text-cyan-300">
                  {demonstratedCount}
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">Demonstrated</p>
              </div>
              <div className="rounded-xl bg-slate-900/60 border border-violet-500/30 p-3">
                <p className="text-lg font-bold font-mono-tabular text-violet-300">
                  {verifiedCount}
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">Verified</p>
              </div>
            </div>

            {workspace.skillEvidence.length === 0 ? (
              <div className="rounded-xl bg-slate-900/40 border border-slate-800/80 p-5 space-y-2">
                <p className="text-sm text-slate-300">
                  No work evidence attached yet.
                </p>
                <p className="text-xs text-slate-400">
                  Link a real project, code snippet, or case study in the Skill Proof Engine so your capabilities are backed by proof.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {workspace.skillEvidence.slice(0, 4).map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl bg-slate-900/50 border border-slate-800 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-100 truncate">
                        {ev.title}
                      </p>
                      <p className="text-xs text-slate-400">
                        {ev.evidenceType.replace('_', ' ')} · {ev.verificationStatus}
                      </p>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Projects, Simulations, Opportunities, Growth Memory */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Project Activity & Achievements */}
          <div className="vyora-surface rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-cyan-300" />
                Projects & Achievements
              </h2>
              <Link to="/skills" className="text-xs text-cyan-300 hover:underline">
                View all
              </Link>
            </div>
            {workspace.projects.length === 0 && workspace.achievements.length === 0 ? (
              <p className="text-xs text-slate-400 leading-relaxed">
                No fabricated projects or achievements here—log your first real project or earn your first proof milestone to populate this space.
              </p>
            ) : (
              <div className="space-y-3">
                {workspace.projects.slice(0, 2).map((p) => (
                  <div key={p.id} className="rounded-xl bg-slate-900/50 border border-slate-800 p-3.5">
                    <p className="text-sm font-medium text-slate-100">{p.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {p.domain} · {p.status.replace('_', ' ')}
                    </p>
                  </div>
                ))}
                {workspace.achievements.slice(0, 2).map((a) => (
                  <div key={a.id} className="rounded-xl bg-indigo-950/40 border border-violet-500/30 p-3.5">
                    <p className="text-xs font-semibold text-violet-200">{a.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{a.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Simulator Assignments */}
          <div className="vyora-surface rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-300" />
                Practice Simulations
              </h2>
              <Link to="/simulator" className="text-xs text-cyan-300 hover:underline">
                Open Lab
              </Link>
            </div>
            <div className="space-y-3">
              {activeChallenges.map((c) => (
                <Link
                  key={c.id}
                  to="/simulator"
                  className="block rounded-xl bg-slate-900/50 border border-slate-800 hover:border-cyan-400/40 p-3.5 transition-colors"
                >
                  <p className="text-xs text-cyan-300">
                    Simulated Practice · {c.discipline}
                  </p>
                  <p className="text-sm font-medium text-slate-100 mt-1">{c.title}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {c.difficulty} · {c.estimatedMinutes} min
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* Recommended Opportunities & Growth Timeline */}
          <div className="vyora-surface rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Radar className="w-4 h-4 text-cyan-300" />
                Opportunities & Memory
              </h2>
              <Link to="/opportunities" className="text-xs text-cyan-300 hover:underline">
                Explore
              </Link>
            </div>
            <div className="space-y-2.5">
              {recommendedOpps.map((opp) => (
                <div key={opp.id} className="rounded-xl bg-slate-900/50 border border-slate-800 p-3">
                  <p className="text-xs font-medium text-slate-100 truncate">{opp.title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {opp.opportunityType} · {opp.isSampleData ? 'Sample Reference' : 'Verified Source'}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-800/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-violet-300" />
                  Recent Growth Memory
                </span>
                <Link to="/growth" className="text-xs text-cyan-300 hover:underline">
                  Timeline
                </Link>
              </div>
              {workspace.growthEvents.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Your chronological milestones will appear here as you progress.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {workspace.growthEvents.slice(0, 2).map((ev) => (
                    <p key={ev.id} className="text-xs text-slate-300 truncate">
                      {ev.stage} · {ev.title}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
