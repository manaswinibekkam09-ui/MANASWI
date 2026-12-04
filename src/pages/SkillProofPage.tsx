import React, { useState } from 'react';
import { Award, ExternalLink, FolderGit2, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';

export default function SkillProofPage() {
  const { workspace, apiFetch, refreshWorkspace } = useAuth();
  const [tierFilter, setTierFilter] = useState<'all' | 'self_reported' | 'demonstrated' | 'verified'>('all');

  // Add Skill State
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState('Engineering');
  const [proficiency, setProficiency] = useState(3);

  // Add Evidence State
  const [evSkillId, setEvSkillId] = useState<string>('');
  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState('project');
  const [evSummary, setEvSummary] = useState('');
  const [evUrl, setEvUrl] = useState('');
  const [evCode, setEvCode] = useState('');

  // Add Project State
  const [projTitle, setProjTitle] = useState('');
  const [projDomain, setProjDomain] = useState('Software Architecture');
  const [projDesc, setProjDesc] = useState('');
  const [projSkills, setProjSkills] = useState('');
  const [projUrl, setProjUrl] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!workspace) {
    return (
      <WorkspaceShell title="Skill Proof Engine" breadcrumb="Demonstrate / Skill Proof Engine">
        <p className="text-sm text-slate-400">Loading Skills Evidence Profile...</p>
      </WorkspaceShell>
    );
  }

  const filteredSkills =
    tierFilter === 'all'
      ? workspace.skills
      : workspace.skills.filter((s) => s.verificationTier === tierFilter);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    setFormError(null);
    setSubmitting(true);
    try {
      await apiFetch('/api/skills', {
        method: 'POST',
        body: JSON.stringify({
          name: skillName.trim(),
          category: skillCategory,
          proficiency,
        }),
      });
      setSkillName('');
      await refreshWorkspace();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to add skill.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSkill = async (id: number) => {
    await apiFetch(`/api/skills/${id}`, { method: 'DELETE' });
    await refreshWorkspace();
  };

  const handleAddEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetSkillId = evSkillId || String(workspace.skills[0]?.id || '');
    if (!targetSkillId || !evTitle.trim() || !evSummary.trim()) {
      setFormError('Select a skill and enter a title and summary for your evidence.');
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await apiFetch('/api/evidence', {
        method: 'POST',
        body: JSON.stringify({
          skillId: Number(targetSkillId),
          title: evTitle.trim(),
          evidenceType: evType,
          summary: evSummary.trim(),
          artifactUrl: evUrl.trim() || undefined,
          codeOrWorkSample: evCode.trim() || undefined,
        }),
      });
      setEvTitle('');
      setEvSummary('');
      setEvUrl('');
      setEvCode('');
      await refreshWorkspace();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to log evidence.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEvidence = async (id: number) => {
    await apiFetch(`/api/evidence/${id}`, { method: 'DELETE' });
    await refreshWorkspace();
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projDesc.trim()) return;
    setFormError(null);
    setSubmitting(true);
    try {
      await apiFetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: projTitle.trim(),
          domain: projDomain,
          description: projDesc.trim(),
          skillsUsed: projSkills.trim() || 'General',
          repoOrDemoUrl: projUrl.trim() || undefined,
          status: 'completed',
        }),
      });
      setProjTitle('');
      setProjDesc('');
      setProjSkills('');
      setProjUrl('');
      await refreshWorkspace();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <WorkspaceShell title="Skill Proof Engine" breadcrumb="Demonstrate / Skill Proof Engine">
      <div className="space-y-8">
        {formError && (
          <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 p-4 text-xs text-rose-200">
            {formError}
          </div>
        )}

        {/* Verification Tier Filter */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900/80 border border-slate-800 rounded-xl">
            {(
              [
                ['all', 'All Skills'],
                ['self_reported', 'Self-Reported'],
                ['demonstrated', 'Demonstrated'],
                ['verified', 'Independently Verified'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTierFilter(key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  tierFilter === key
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-400">
            Attach a work sample to elevate any Self-Reported skill to Demonstrated.
          </p>
        </div>

        {/* Add Skill + Attach Work Sample */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddSkill}
            className="lg:col-span-5 vyora-surface rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-cyan-300" />
              Register a Capability
            </h2>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Skill Name</label>
              <input
                type="text"
                required
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="e.g., PostgreSQL Schema Design"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Category</label>
                <select
                  value={skillCategory}
                  onChange={(e) => setSkillCategory(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Data & AI">Data & AI</option>
                  <option value="Design">Design</option>
                  <option value="Security">Security</option>
                  <option value="Strategy">Strategy</option>
                  <option value="Leadership">Leadership</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Self-Assessed Level (1-5)
                </label>
                <select
                  value={proficiency}
                  onChange={(e) => setProficiency(Number(e.target.value))}
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  <option value={1}>1 · Foundational</option>
                  <option value={2}>2 · Emerging</option>
                  <option value={3}>3 · Applied</option>
                  <option value={4}>4 · Advanced</option>
                  <option value={5}>5 · Mastery</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-indigo-950 border border-cyan-400/40 text-xs font-semibold text-cyan-200 hover:bg-indigo-900"
            >
              Add as Self-Reported Baseline
            </button>
          </form>

          <form
            onSubmit={handleAddEvidence}
            className="lg:col-span-7 vyora-surface rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-300" />
              Attach Work Sample (Elevates to Demonstrated)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Target Skill</label>
                <select
                  value={evSkillId || String(workspace.skills[0]?.id || '')}
                  onChange={(e) => setEvSkillId(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  {workspace.skills.length === 0 ? (
                    <option value="">Add a skill first</option>
                  ) : (
                    workspace.skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.verificationTier.replace('_', ' ')})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Evidence Type</label>
                <select
                  value={evType}
                  onChange={(e) => setEvType(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  <option value="project">Completed Project</option>
                  <option value="coding_exercise">Practical Coding Exercise</option>
                  <option value="case_study">Case Study</option>
                  <option value="design_challenge">Design Challenge</option>
                  <option value="technical_demo">Technical Demonstration</option>
                  <option value="certification">Certification Reference</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Evidence Title</label>
                <input
                  type="text"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="e.g., Parameterized Drizzle API Repository"
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Public Artifact URL (Optional)
                </label>
                <input
                  type="url"
                  value={evUrl}
                  onChange={(e) => setEvUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">
                What did you build, solve, or prove?
              </label>
              <textarea
                rows={2}
                required
                value={evSummary}
                onChange={(e) => setEvSummary(e.target.value)}
                placeholder="Describe architecture choices, trade-offs, and measurable outcomes..."
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Code Snippet or Work Sample Excerpt (Optional)
              </label>
              <textarea
                rows={2}
                value={evCode}
                onChange={(e) => setEvCode(e.target.value)}
                placeholder="Paste a short function, SQL query, or case excerpt..."
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-200"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || workspace.skills.length === 0}
              className="px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300 disabled:opacity-40"
            >
              Submit Skill Evidence
            </button>
          </form>
        </div>

        {/* Skills Evidence Profile Table/Grid */}
        <div className="vyora-surface rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <Award className="w-4 h-4 text-violet-300" />
            Skills Evidence Profile
          </h2>

          {filteredSkills.length === 0 ? (
            <p className="text-sm text-slate-400">
              No skills match this verification filter yet.
            </p>
          ) : (
            <div className="space-y-4">
              {filteredSkills.map((skill) => {
                const attached = workspace.skillEvidence.filter(
                  (e) => e.skillId === skill.id
                );
                return (
                  <div
                    key={skill.id}
                    className="rounded-xl bg-slate-900/50 border border-slate-800 p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100">
                          {skill.name}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {skill.category} · Level {skill.proficiency}/5 ·{' '}
                          <span
                            className={
                              skill.verificationTier === 'verified'
                                ? 'text-violet-300 font-medium'
                                : skill.verificationTier === 'demonstrated'
                                ? 'text-cyan-300 font-medium'
                                : 'text-amber-300 font-medium'
                            }
                          >
                            {skill.verificationTier.replace('_', ' ').toUpperCase()}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill.id)}
                        aria-label={`Delete ${skill.name}`}
                        className="p-1.5 text-slate-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {attached.length > 0 && (
                      <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                        {attached.map((ev) => (
                          <div
                            key={ev.id}
                            className="rounded-lg bg-slate-950/60 border border-slate-800 p-3.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-cyan-200">
                                {ev.title}
                              </span>
                              <div className="flex items-center gap-3">
                                {ev.artifactUrl && (
                                  <a
                                    href={ev.artifactUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-cyan-300 inline-flex items-center gap-1 hover:underline"
                                  >
                                    Artifact <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEvidence(ev.id)}
                                  aria-label={`Remove evidence ${ev.title}`}
                                  className="text-slate-500 hover:text-rose-300"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="text-xs text-slate-300">{ev.summary}</p>
                            {ev.codeOrWorkSample && (
                              <pre className="text-[11px] font-mono text-slate-300 bg-slate-900 rounded-lg p-2.5 overflow-x-auto">
                                {ev.codeOrWorkSample}
                              </pre>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Projects Portfolio Log */}
        <div className="vyora-surface rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-cyan-300" />
            Completed & Active Projects
          </h2>

          <form onSubmit={handleAddProject} className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-4 border-b border-slate-800">
            <input
              type="text"
              required
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              placeholder="Project title"
              className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
            <input
              type="text"
              value={projDomain}
              onChange={(e) => setProjDomain(e.target.value)}
              placeholder="Domain (e.g., Security Tooling)"
              className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
            <input
              type="text"
              value={projSkills}
              onChange={(e) => setProjSkills(e.target.value)}
              placeholder="Skills used (comma separated)"
              className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
            <input
              type="url"
              value={projUrl}
              onChange={(e) => setProjUrl(e.target.value)}
              placeholder="Repository or live demo URL (optional)"
              className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
            <textarea
              rows={2}
              required
              value={projDesc}
              onChange={(e) => setProjDesc(e.target.value)}
              placeholder="Describe the problem solved and technical or design outcomes..."
              className="md:col-span-2 bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-indigo-950 border border-cyan-400/40 text-xs font-semibold text-cyan-200 hover:bg-indigo-900"
              >
                Log Project
              </button>
            </div>
          </form>

          {workspace.projects.length === 0 ? (
            <p className="text-xs text-slate-400">No projects logged yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workspace.projects.map((p) => (
                <div key={p.id} className="rounded-xl bg-slate-900/50 border border-slate-800 p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-100">{p.title}</h3>
                      <p className="text-xs text-slate-400">{p.domain} · {p.skillsUsed}</p>
                    </div>
                    {p.repoOrDemoUrl && (
                      <a
                        href={p.repoOrDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-cyan-300 hover:underline shrink-0"
                      >
                        Open
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-slate-300">{p.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
