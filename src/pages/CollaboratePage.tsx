import React, { useCallback, useEffect, useState } from 'react';
import { Ban, Flag, Plus, Send, Users } from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';

interface CollabData {
  groups: Array<{
    id: number;
    creatorUserId: number;
    title: string;
    focusArea: string;
    description: string;
    neededSkillsJson: string;
    groupType: string;
    memberCount: number;
    joined: boolean;
    posts: Array<{
      id: number;
      authorUserId: number;
      authorName: string;
      content: string;
      postType: string;
      createdAt: string;
    }>;
  }>;
  peers: Array<{
    id: number;
    displayName: string;
    role: string;
    headline: string | null;
    currentFocus: string | null;
    skills: Array<{ name: string; verificationTier: string }>;
  }>;
  blockedUserIds: number[];
}

export default function CollaboratePage() {
  const { apiFetch } = useAuth();
  const [data, setData] = useState<CollabData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create group state
  const [title, setTitle] = useState('');
  const [focusArea, setFocusArea] = useState('');
  const [description, setDescription] = useState('');
  const [neededSkills, setNeededSkills] = useState('');
  const [groupType, setGroupType] = useState('Project Squad');

  // Post state per group
  const [postInputs, setPostInputs] = useState<Record<number, string>>({});
  const [reportTarget, setReportTarget] = useState<{
    type: 'user' | 'group' | 'post';
    id: number;
    label: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState('');

  const loadUniverse = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<CollabData>('/api/collaborate');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load collaboration space.');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    loadUniverse();
  }, [loadUniverse]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !focusArea.trim() || !description.trim()) return;
    await apiFetch('/api/collaborate/groups', {
      method: 'POST',
      body: JSON.stringify({
        title: title.trim(),
        focusArea: focusArea.trim(),
        description: description.trim(),
        groupType,
        neededSkills: neededSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    setTitle('');
    setFocusArea('');
    setDescription('');
    setNeededSkills('');
    await loadUniverse();
  };

  const handleJoinGroup = async (groupId: number) => {
    await apiFetch(`/api/collaborate/groups/${groupId}/join`, { method: 'POST' });
    await loadUniverse();
  };

  const handleCreatePost = async (groupId: number) => {
    const content = (postInputs[groupId] || '').trim();
    if (!content) return;
    await apiFetch(`/api/collaborate/groups/${groupId}/posts`, {
      method: 'POST',
      body: JSON.stringify({ content, postType: 'knowledge_share' }),
    });
    setPostInputs((prev) => ({ ...prev, [groupId]: '' }));
    await loadUniverse();
  };

  const handleBlockUser = async (targetUserId: number) => {
    await apiFetch('/api/collaborate/block', {
      method: 'POST',
      body: JSON.stringify({ targetUserId }),
    });
    await loadUniverse();
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget || !reportReason.trim()) return;
    await apiFetch('/api/collaborate/report', {
      method: 'POST',
      body: JSON.stringify({
        targetType: reportTarget.type,
        targetId: reportTarget.id,
        reason: reportReason.trim(),
      }),
    });
    setReportTarget(null);
    setReportReason('');
  };

  return (
    <WorkspaceShell
      title="Collaboration Universe"
      breadcrumb="Connect / Collaboration Universe"
    >
      <div className="space-y-8">
        {error && (
          <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 p-4 text-xs text-rose-200">
            {error}
          </div>
        )}

        {/* Safety Report Modal Inline */}
        {reportTarget && (
          <form
            onSubmit={handleSubmitReport}
            className="vyora-surface-elevated rounded-2xl p-5 border-amber-400/40 space-y-3"
          >
            <p className="text-sm font-semibold text-amber-200">
              Report {reportTarget.type}: {reportTarget.label}
            </p>
            <input
              type="text"
              required
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Describe the safety, spam, or conduct concern..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-semibold"
              >
                Submit Report
              </button>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Create Collaborative Group */}
        <form
          onSubmit={handleCreateGroup}
          className="vyora-surface rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyan-300" />
            Launch a Collaborative Squad or Circle
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Squad or project title"
              className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
            <input
              type="text"
              required
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              placeholder="Focus area (e.g., Applied AI Safety)"
              className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
            <select
              value={groupType}
              onChange={(e) => setGroupType(e.target.value)}
              className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            >
              <option value="Project Squad">Project Squad</option>
              <option value="Challenge Team">Challenge Team</option>
              <option value="Study Circle">Study Circle</option>
              <option value="Mentorship Pod">Mentorship Pod</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={neededSkills}
              onChange={(e) => setNeededSkills(e.target.value)}
              placeholder="Complementary skills sought (comma separated)"
              className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief collaboration goal & cadence"
              className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300"
          >
            Create Collaboration Group
          </button>
        </form>

        {loading ? (
          <p className="text-sm text-slate-400">Loading collaboration groups and peers...</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Groups Feed */}
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-base font-semibold text-slate-100">
                Active Collaboration Spaces
              </h2>
              {(data?.groups ?? []).length === 0 ? (
                <div className="vyora-surface rounded-2xl p-6 text-sm text-slate-400">
                  No public squads created yet. Start the first project squad or mentorship pod above.
                </div>
              ) : (
                data!.groups.map((group) => {
                  let skillsList: string[] = [];
                  try {
                    skillsList = JSON.parse(group.neededSkillsJson);
                  } catch {
                    skillsList = [];
                  }
                  return (
                    <div key={group.id} className="vyora-surface rounded-2xl p-6 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-cyan-300">
                            {group.groupType} · {group.focusArea} · {group.memberCount} members
                          </p>
                          <h3 className="text-base font-semibold text-slate-100 mt-1">
                            {group.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setReportTarget({
                                type: 'group',
                                id: group.id,
                                label: group.title,
                              })
                            }
                            aria-label={`Report ${group.title}`}
                            className="p-1.5 text-slate-500 hover:text-amber-300"
                          >
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                          {!group.joined && (
                            <button
                              type="button"
                              onClick={() => handleJoinGroup(group.id)}
                              className="px-3.5 py-1.5 rounded-lg bg-indigo-950 border border-cyan-400/50 text-xs font-medium text-cyan-200"
                            >
                              Join
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-slate-300">{group.description}</p>
                      {skillsList.length > 0 && (
                        <p className="text-xs text-slate-400">
                          Complementary skills: {skillsList.join(' · ')}
                        </p>
                      )}

                      {group.joined && (
                        <div className="pt-3 border-t border-slate-800 space-y-3">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={postInputs[group.id] || ''}
                              onChange={(e) =>
                                setPostInputs((prev) => ({
                                  ...prev,
                                  [group.id]: e.target.value,
                                }))
                              }
                              placeholder="Share a knowledge note or progress update..."
                              className="flex-1 bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
                            />
                            <button
                              type="button"
                              onClick={() => handleCreatePost(group.id)}
                              className="px-3.5 py-2 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {group.posts.map((post) => (
                            <div
                              key={post.id}
                              className="rounded-xl bg-slate-900/60 border border-slate-800 p-3 space-y-1"
                            >
                              <div className="flex items-center justify-between text-[11px] text-slate-400">
                                <span className="font-medium text-slate-200">
                                  {post.authorName}
                                </span>
                                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                              </div>
                              <p className="text-xs text-slate-300">{post.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Peers Directory (Real Opted-In Users Only) */}
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Users className="w-4 h-4 text-violet-300" />
                Collaborators & Mentors
              </h2>
              {(data?.peers ?? []).length === 0 ? (
                <div className="vyora-surface rounded-2xl p-6 text-xs text-slate-400 leading-relaxed">
                  No other public or collaborator-visible profiles are registered yet. VYORA never populates directories with fabricated teammates.
                </div>
              ) : (
                data!.peers.map((peer) => (
                  <div key={peer.id} className="vyora-surface rounded-2xl p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-100">
                          {peer.displayName}
                        </p>
                        <p className="text-xs text-cyan-300">{peer.role}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setReportTarget({
                              type: 'user',
                              id: peer.id,
                              label: peer.displayName,
                            })
                          }
                          aria-label={`Report ${peer.displayName}`}
                          className="p-1.5 text-slate-500 hover:text-amber-300"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBlockUser(peer.id)}
                          aria-label={`Block ${peer.displayName}`}
                          className="p-1.5 text-slate-500 hover:text-rose-300"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    {peer.headline && (
                      <p className="text-xs text-slate-300">{peer.headline}</p>
                    )}
                    {peer.skills.length > 0 && (
                      <p className="text-[11px] text-slate-400">
                        Capabilities: {peer.skills.map((s) => s.name).join(' · ')}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
