import React, { useCallback, useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import { WorkspaceShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';

interface AdminOverview {
  users: Array<{
    id: number;
    email: string;
    displayName: string;
    role: string;
    onboardingCompleted: boolean;
    createdAt: string;
  }>;
  reports: Array<{
    id: number;
    targetType: string;
    targetId: number;
    reason: string;
    status: string;
    createdAt: string;
  }>;
  auditLogs: Array<{
    id: number;
    actorEmail: string | null;
    action: string;
    resourceType: string;
    resourceId: string | null;
    createdAt: string;
  }>;
  opportunitiesCount: number;
  challengesCount: number;
}

export default function AdminPage() {
  const { workspace, apiFetch } = useAuth();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [oppTitle, setOppTitle] = useState('');
  const [oppOrg, setOppOrg] = useState('');
  const [oppType, setOppType] = useState('Internship');
  const [oppUrl, setOppUrl] = useState('');
  const [oppEligibility, setOppEligibility] = useState('');
  const [oppDesc, setOppDesc] = useState('');
  const [oppSkills, setOppSkills] = useState('');

  const loadAdmin = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<AdminOverview>('/api/admin/overview');
      setOverview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin access denied.');
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  const handleRoleChange = async (userId: number, role: string) => {
    await apiFetch(`/api/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    await loadAdmin();
  };

  const handleReportStatus = async (reportId: number, status: string) => {
    await apiFetch(`/api/admin/reports/${reportId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadAdmin();
  };

  const handlePublishOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/opportunities', {
      method: 'POST',
      body: JSON.stringify({
        title: oppTitle.trim(),
        organization: oppOrg.trim(),
        opportunityType: oppType,
        sourceUrl: oppUrl.trim(),
        eligibility: oppEligibility.trim(),
        description: oppDesc.trim(),
        verificationStatus: 'verified_source',
        requiredSkills: oppSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    setOppTitle('');
    setOppOrg('');
    setOppUrl('');
    setOppEligibility('');
    setOppDesc('');
    setOppSkills('');
    await loadAdmin();
  };

  if (workspace?.user?.role !== 'admin') {
    return (
      <WorkspaceShell title="Administration Console" breadcrumb="Admin / Restricted">
        <div className="vyora-surface rounded-2xl p-6 text-sm text-rose-200 border-rose-500/40">
          Administrator privileges are enforced on the server and required to access this console.
        </div>
      </WorkspaceShell>
    );
  }

  return (
    <WorkspaceShell title="Administration Console" breadcrumb="Admin / Governance & Audit">
      <div className="space-y-8">
        {error && (
          <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 p-4 text-xs text-rose-200">
            {error}
          </div>
        )}

        {loading || !overview ? (
          <p className="text-sm text-slate-400">Loading governance console...</p>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="vyora-surface rounded-2xl p-5">
                <p className="text-xs text-slate-400">Registered Users</p>
                <p className="text-2xl font-bold font-mono-tabular text-slate-100 mt-1">
                  {overview.users.length}
                </p>
              </div>
              <div className="vyora-surface rounded-2xl p-5">
                <p className="text-xs text-slate-400">Open Safety Reports</p>
                <p className="text-2xl font-bold font-mono-tabular text-amber-300 mt-1">
                  {overview.reports.filter((r) => r.status === 'open').length}
                </p>
              </div>
              <div className="vyora-surface rounded-2xl p-5">
                <p className="text-xs text-slate-400">Catalog Opportunities</p>
                <p className="text-2xl font-bold font-mono-tabular text-cyan-300 mt-1">
                  {overview.opportunitiesCount}
                </p>
              </div>
              <div className="vyora-surface rounded-2xl p-5">
                <p className="text-xs text-slate-400">Simulator Scenarios</p>
                <p className="text-2xl font-bold font-mono-tabular text-violet-300 mt-1">
                  {overview.challengesCount}
                </p>
              </div>
            </div>

            {/* Publish Verified Opportunity */}
            <form
              onSubmit={handlePublishOpportunity}
              className="vyora-surface rounded-2xl p-6 space-y-4"
            >
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-300" />
                Publish Verified Opportunity Listing
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={oppTitle}
                  onChange={(e) => setOppTitle(e.target.value)}
                  placeholder="Opportunity title"
                  className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
                />
                <input
                  type="text"
                  required
                  value={oppOrg}
                  onChange={(e) => setOppOrg(e.target.value)}
                  placeholder="Organization"
                  className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
                />
                <select
                  value={oppType}
                  onChange={(e) => setOppType(e.target.value)}
                  className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
                >
                  <option value="Internship">Internship</option>
                  <option value="Hackathon">Hackathon</option>
                  <option value="Scholarship">Scholarship</option>
                  <option value="Research">Research</option>
                  <option value="Workshop">Workshop</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="url"
                  required
                  value={oppUrl}
                  onChange={(e) => setOppUrl(e.target.value)}
                  placeholder="Official source URL (https://...)"
                  className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
                />
                <input
                  type="text"
                  required
                  value={oppEligibility}
                  onChange={(e) => setOppEligibility(e.target.value)}
                  placeholder="Eligibility summary"
                  className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={oppSkills}
                  onChange={(e) => setOppSkills(e.target.value)}
                  placeholder="Required skills (comma separated)"
                  className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
                />
                <input
                  type="text"
                  required
                  value={oppDesc}
                  onChange={(e) => setOppDesc(e.target.value)}
                  placeholder="Concise description"
                  className="bg-slate-900/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold"
              >
                Publish Verified Listing
              </button>
            </form>

            {/* User RBAC Management */}
            <div className="vyora-surface rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-slate-100">
                User Role Governance
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-4">User</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Role</th>
                      <th className="py-2">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {overview.users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-2.5 pr-4 text-slate-100 font-medium">
                          {u.displayName}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-400">{u.email}</td>
                        <td className="py-2.5 pr-4">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200"
                          >
                            <option value="member">member</option>
                            <option value="mentor">mentor</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="py-2.5 font-mono-tabular text-slate-400">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Moderation & Audit Logs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="vyora-surface rounded-2xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-slate-100">
                  Safety Moderation Queue
                </h2>
                {overview.reports.length === 0 ? (
                  <p className="text-xs text-slate-400">No safety reports filed.</p>
                ) : (
                  <div className="space-y-3">
                    {overview.reports.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl bg-slate-900/60 border border-slate-800 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-100">
                            {r.targetType} #{r.targetId} · {r.reason}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Status: {r.status}
                          </p>
                        </div>
                        <select
                          value={r.status}
                          onChange={(e) => handleReportStatus(r.id, e.target.value)}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200"
                        >
                          <option value="open">open</option>
                          <option value="reviewed">reviewed</option>
                          <option value="resolved">resolved</option>
                          <option value="dismissed">dismissed</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="vyora-surface rounded-2xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-slate-100">
                  Security Audit Log
                </h2>
                {overview.auditLogs.length === 0 ? (
                  <p className="text-xs text-slate-400">No audit events recorded yet.</p>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {overview.auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-lg bg-slate-900/60 border border-slate-800 px-3 py-2 text-xs flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-cyan-300 truncate">{log.action}</p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {log.actorEmail || 'system'} · {log.resourceType}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-slate-500 shrink-0">
                          {new Date(log.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </WorkspaceShell>
  );
}
