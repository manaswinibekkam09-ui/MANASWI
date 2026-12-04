import React, { useState } from 'react';
import { Award, CheckCircle2, UserCheck } from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { workspace, apiFetch, refreshWorkspace } = useAuth();
  const [displayName, setDisplayName] = useState(workspace?.user?.displayName || '');
  const [headline, setHeadline] = useState(workspace?.profile?.headline || '');
  const [bio, setBio] = useState(workspace?.profile?.bio || '');
  const [location, setLocation] = useState(workspace?.profile?.location || '');
  const [targetDirection, setTargetDirection] = useState(
    workspace?.profile?.targetDirection || ''
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!workspace) {
    return (
      <WorkspaceShell title="Professional Identity" breadcrumb="Profile / Identity">
        <p className="text-sm text-slate-400">Loading profile...</p>
      </WorkspaceShell>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await apiFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName,
          headline,
          bio,
          location,
          targetDirection,
        }),
      });
      await refreshWorkspace();
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <WorkspaceShell title="Professional Identity" breadcrumb="Profile / Identity">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-6 vyora-surface rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-cyan-300" />
            Identity & Direction
          </h2>

          {savedNotice && (
            <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 p-3 text-xs text-emerald-200">
              Identity updated in PostgreSQL.
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-300 mb-1">Display Name</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Headline</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="What are you building and exploring?"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Target Direction</label>
            <input
              type="text"
              value={targetDirection}
              onChange={(e) => setTargetDirection(e.target.value)}
              placeholder="e.g., AI Product Engineer"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Location / Timezone</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Bengaluru / Remote"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Narrative Bio</label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share how you approach complex problems and what kind of work energizes you..."
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300"
          >
            {saving ? 'Saving...' : 'Save Identity'}
          </button>
        </form>

        {/* Evidence-First Summary Preview */}
        <div className="lg:col-span-6 vyora-surface rounded-2xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-800">
            <p className="text-xs text-cyan-300">
              Evidence-First Profile Preview · Visibility:{' '}
              {workspace.privacy?.profileVisibility || 'collaborators'}
            </p>
            <h2 className="text-xl font-bold text-slate-50 mt-1">
              {workspace.user.displayName}
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              {workspace.profile?.headline || 'No headline configured yet'}
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-violet-300" />
              Demonstrated & Verified Capabilities
            </h3>
            {workspace.skills.filter((s) => s.verificationTier !== 'self_reported').length === 0 ? (
              <p className="text-xs text-slate-400">
                No demonstrated skills yet. Attach a work sample in the Skill Proof Engine to highlight verified proof here.
              </p>
            ) : (
              <div className="space-y-2">
                {workspace.skills
                  .filter((s) => s.verificationTier !== 'self_reported')
                  .map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl bg-slate-900/60 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-100 font-medium">{s.name}</span>
                      <span className="text-cyan-300 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {s.verificationTier}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-200">
              Practice Simulations Completed
            </h3>
            <p className="text-xs text-slate-400">
              {workspace.challengeSubmissions.length} Simulated Practice Assignment(s) completed (labeled transparently as simulations).
            </p>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
