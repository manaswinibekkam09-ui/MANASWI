import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Shield, Trash2 } from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { workspace, apiFetch, refreshWorkspace, signOut } = useAuth();
  const navigate = useNavigate();

  const [visibility, setVisibility] = useState<'private' | 'collaborators' | 'public'>(
    workspace?.privacy?.profileVisibility || 'collaborators'
  );
  const [showSkillEvidence, setShowSkillEvidence] = useState(
    workspace?.privacy?.showSkillEvidence ?? true
  );
  const [allowMentorRequests, setAllowMentorRequests] = useState(
    workspace?.privacy?.allowMentorRequests ?? true
  );
  const [allowAiInsights, setAllowAiInsights] = useState(
    workspace?.privacy?.allowAiInsights ?? true
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteText, setDeleteText] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!workspace) {
    return (
      <WorkspaceShell title="Privacy & Account Controls" breadcrumb="Settings / Privacy">
        <p className="text-sm text-slate-400">Loading settings...</p>
      </WorkspaceShell>
    );
  }

  const handleSavePrivacy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    setError(null);
    try {
      await apiFetch('/api/privacy', {
        method: 'PATCH',
        body: JSON.stringify({
          profileVisibility: visibility,
          showSkillEvidence,
          allowMentorRequests,
          allowAiInsights,
        }),
      });
      await refreshWorkspace();
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save privacy preferences.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    setError(null);
    try {
      const payload = await apiFetch<Record<string, unknown>>('/api/export');
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'vyora-personal-export.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Data export failed.');
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteText !== 'DELETE') return;
    setError(null);
    try {
      await apiFetch('/api/account', { method: 'DELETE' });
      await signOut();
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Account deletion failed.');
    }
  };

  return (
    <WorkspaceShell title="Privacy & Account Controls" breadcrumb="Settings / Privacy">
      <div className="max-w-3xl space-y-6">
        {error && (
          <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 p-4 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSavePrivacy}
          className="vyora-surface rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-300" />
              Privacy & AI Data Boundaries
            </h2>
            {savedNotice && (
              <span className="text-xs text-emerald-300">Preferences saved</span>
            )}
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1.5">
              Profile Visibility
            </label>
            <select
              value={visibility}
              onChange={(e) =>
                setVisibility(e.target.value as 'private' | 'collaborators' | 'public')
              }
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100"
            >
              <option value="private">Private (Hidden from Collaborator Universe)</option>
              <option value="collaborators">Collaborators (Visible inside ecosystem)</option>
              <option value="public">Public Identity</option>
            </select>
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm text-slate-100">Show Skill Evidence Samples</p>
                <p className="text-xs text-slate-400">
                  Allow collaborators to view attached proof summaries
                </p>
              </div>
              <input
                type="checkbox"
                checked={showSkillEvidence}
                onChange={(e) => setShowSkillEvidence(e.target.checked)}
                className="w-4 h-4 accent-cyan-400"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm text-slate-100">Allow Mentor & Squad Requests</p>
                <p className="text-xs text-slate-400">
                  Appear in complementary skills discovery
                </p>
              </div>
              <input
                type="checkbox"
                checked={allowMentorRequests}
                onChange={(e) => setAllowMentorRequests(e.target.checked)}
                className="w-4 h-4 accent-cyan-400"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm text-slate-100">
                  Enable AI Growth Intelligence Insights
                </p>
                <p className="text-xs text-slate-400">
                  Only anonymized capability data (no email or private IDs) is sent to Gemini
                </p>
              </div>
              <input
                type="checkbox"
                checked={allowAiInsights}
                onChange={(e) => setAllowAiInsights(e.target.checked)}
                className="w-4 h-4 accent-cyan-400"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300"
          >
            {saving ? 'Saving...' : 'Save Privacy Controls'}
          </button>
        </form>

        {/* Data Export */}
        <div className="vyora-surface rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Export Your Data
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Download a full JSON archive of your profile, skills, evidence, projects, simulations, and Growth Memory.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-100 hover:border-cyan-400/50 shrink-0"
          >
            <Download className="w-4 h-4 text-cyan-300" />
            Export JSON
          </button>
        </div>

        {/* Account Deletion */}
        <div className="vyora-surface rounded-2xl p-6 border-rose-500/30 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-rose-200 flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              Delete Account Permanently
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Removes your VYORA profile, skill evidence, goals, and Growth Memory from PostgreSQL. This action cannot be undone.
            </p>
          </div>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="px-4 py-2 rounded-xl border border-rose-500/50 text-xs font-medium text-rose-200 hover:bg-rose-950/40"
            >
              Request Account Deletion
            </button>
          ) : (
            <div className="space-y-3 pt-2">
              <p className="text-xs text-rose-200">
                Type <strong>DELETE</strong> below to permanently erase your workspace records:
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={deleteText}
                  onChange={(e) => setDeleteText(e.target.value)}
                  placeholder="Type DELETE"
                  className="bg-slate-900 border border-rose-500/40 rounded-xl px-3.5 py-2 text-sm text-slate-100"
                />
                <button
                  type="button"
                  disabled={deleteText !== 'DELETE'}
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold disabled:opacity-40"
                >
                  Confirm Permanent Deletion
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false);
                    setDeleteText('');
                  }}
                  className="text-xs text-slate-400 hover:text-slate-200 px-3"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
