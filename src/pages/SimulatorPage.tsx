import React, { useState } from 'react';
import { CheckCircle2, Clock, Send, Terminal } from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';

function parseArray(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function SimulatorPage() {
  const { workspace, catalog, catalogLoading, apiFetch, refreshWorkspace } = useAuth();
  const [disciplineFilter, setDisciplineFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submissionText, setSubmissionText] = useState('');
  const [artifactUrl, setArtifactUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const challenges = catalog?.challenges ?? [];
  const disciplines = ['All', ...Array.from(new Set(challenges.map((c) => c.discipline)))];
  const filtered =
    disciplineFilter === 'All'
      ? challenges
      : challenges.filter((c) => c.discipline === disciplineFilter);

  const activeChallenge =
    challenges.find((c) => c.id === selectedId) || filtered[0] || null;

  const userSubmissions = (workspace?.challengeSubmissions ?? []).filter(
    (s) => s.challengeId === activeChallenge?.id
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChallenge) return;
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      await apiFetch(`/api/simulations/${activeChallenge.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          submissionContent: submissionText.trim(),
          artifactUrl: artifactUrl.trim() || undefined,
        }),
      });
      setSubmissionText('');
      setArtifactUrl('');
      setSuccessMsg(
        'Simulated practice assignment recorded. Review feedback below.'
      );
      await refreshWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit simulation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <WorkspaceShell
      title="Experience Simulator"
      breadcrumb="Demonstrate / Experience Simulator"
    >
      <div className="space-y-6">
        <div className="rounded-xl bg-indigo-950/60 border border-indigo-700/40 px-4 py-3 text-xs text-slate-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            Honest Labeling Notice: All challenges here are{' '}
            <strong className="text-cyan-300">Simulated Practice Assignments</strong>{' '}
            for capability building and are never represented as actual employment history.
          </span>
          <span className="font-mono-tabular text-slate-400">
            {workspace?.challengeSubmissions.length ?? 0} completed
          </span>
        </div>

        {/* Discipline Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900/80 border border-slate-800 rounded-xl w-fit">
          {disciplines.map((disc) => (
            <button
              key={disc}
              type="button"
              onClick={() => setDisciplineFilter(disc)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                disciplineFilter === disc
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:text-slate-100'
              }`}
            >
              {disc}
            </button>
          ))}
        </div>

        {catalogLoading ? (
          <p className="text-sm text-slate-400">Loading simulation scenarios...</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Challenge Catalog */}
            <div className="lg:col-span-5 space-y-3">
              {filtered.map((ch) => {
                const isSelected = activeChallenge?.id === ch.id;
                const completedCount = (workspace?.challengeSubmissions ?? []).filter(
                  (s) => s.challengeId === ch.id
                ).length;

                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(ch.id);
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className={`w-full text-left rounded-2xl p-5 border transition-colors ${
                      isSelected
                        ? 'bg-indigo-950/85 border-cyan-400/50'
                        : 'vyora-surface hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-cyan-300">
                      <span>{ch.discipline}</span>
                      <span className="font-mono-tabular text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {ch.estimatedMinutes}m
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-100 mt-1.5">
                      {ch.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Simulated Practice · {ch.difficulty}
                      {completedCount > 0 ? ` · ${completedCount} submitted` : ''}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Simulation Workbench */}
            {activeChallenge && (
              <div className="lg:col-span-7 space-y-6">
                <div className="vyora-surface rounded-2xl p-7 space-y-5">
                  <div className="space-y-2 pb-4 border-b border-slate-800">
                    <div className="flex items-center justify-between gap-2 text-xs text-cyan-300">
                      <span className="flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5" />
                        Simulated Practice Assignment · {activeChallenge.discipline}
                      </span>
                      <span className="font-mono-tabular text-slate-400">
                        {activeChallenge.difficulty}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-50">
                      {activeChallenge.title}
                    </h2>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {activeChallenge.scenarioBrief}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-200">
                      Task Instructions
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {activeChallenge.taskInstructions}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-200">
                      Evaluation Criteria
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {parseArray(activeChallenge.evaluationCriteriaJson).map((crit, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{crit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-xs text-slate-400">
                    Target Skills:{' '}
                    {parseArray(activeChallenge.targetSkillsJson).join(' · ')}
                  </p>

                  {error && (
                    <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 p-3 text-xs text-rose-200">
                      {error}
                    </div>
                  )}
                  {successMsg && (
                    <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 p-3 text-xs text-emerald-200">
                      {successMsg}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-3 pt-2 border-t border-slate-800">
                    <label
                      htmlFor="sim-response"
                      className="block text-xs font-medium text-slate-200"
                    >
                      Your Practice Solution
                    </label>
                    <textarea
                      id="sim-response"
                      rows={6}
                      required
                      value={submissionText}
                      onChange={(e) => setSubmissionText(e.target.value)}
                      placeholder="Write your architecture plan, UX flow, code solution, or decision memo..."
                      className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100"
                    />
                    <input
                      type="url"
                      value={artifactUrl}
                      onChange={(e) => setArtifactUrl(e.target.value)}
                      placeholder="Optional supporting link (GitHub Gist, Figma, Doc URL)"
                      className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-100"
                    />
                    <button
                      type="submit"
                      disabled={submitting || submissionText.trim().length < 25}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300 disabled:opacity-40"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {submitting
                        ? 'Recording & Evaluating...'
                        : 'Submit Simulation Response'}
                    </button>
                  </form>
                </div>

                {/* Past Submissions & Constructive Feedback */}
                {userSubmissions.length > 0 && (
                  <div className="vyora-surface rounded-2xl p-6 space-y-4">
                    <h3 className="text-sm font-semibold text-slate-100">
                      Your Simulation Submissions & Feedback
                    </h3>
                    {userSubmissions.map((sub) => {
                      const strengths = parseArray(sub.strengthsJson);
                      const improvements = parseArray(sub.improvementsJson);
                      return (
                        <div
                          key={sub.id}
                          className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-cyan-300 font-medium">
                              {sub.isSimulationLabel}
                            </span>
                            <span className="text-slate-400 font-mono-tabular">
                              {new Date(sub.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 whitespace-pre-wrap">
                            {sub.submissionContent}
                          </p>
                          {sub.feedbackSummary && (
                            <div className="pt-3 border-t border-slate-800 space-y-2">
                              <p className="text-xs font-medium text-violet-200">
                                Constructive Review
                              </p>
                              <p className="text-xs text-slate-200">
                                {sub.feedbackSummary}
                              </p>
                              {strengths.length > 0 && (
                                <p className="text-xs text-emerald-300">
                                  Strengths: {strengths.join('; ')}
                                </p>
                              )}
                              {improvements.length > 0 && (
                                <p className="text-xs text-amber-300">
                                  Areas to sharpen: {improvements.join('; ')}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
