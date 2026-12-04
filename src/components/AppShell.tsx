import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Compass,
  Cpu,
  Dna,
  LayoutDashboard,
  LogOut,
  Menu,
  Radar,
  Settings,
  Shield,
  Sparkles,
  Terminal,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GrowthAssistantPanel } from './GrowthAssistantPanel';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/potential', label: 'Potential DNA', icon: Dna },
  { to: '/explore', label: 'Future Paths', icon: Compass },
  { to: '/skills', label: 'Skill Proof Engine', icon: Award },
  { to: '/simulator', label: 'Simulator', icon: Terminal },
  { to: '/opportunities', label: 'Opportunities', icon: Radar },
  { to: '/collaborate', label: 'Collaborate', icon: Users },
  { to: '/growth', label: 'Growth Memory', icon: Activity },
  { to: '/profile', label: 'Identity', icon: UserCheck },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function PublicHeader() {
  const { firebaseUser } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B19]/85 backdrop-blur-md">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
        >
          VYORA
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <a
            href="#problem"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Philosophy
          </a>
          <a
            href="#potential-dna"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Potential DNA
          </a>
          <a
            href="#skill-proof"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Skill Proof
          </a>
          <a
            href="#simulator"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Simulator
          </a>
          <a
            href="#faq"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            FAQ
          </a>
        </nav>

        <div className="shrink-0">
          <Link
            to={firebaseUser ? '/dashboard' : '/auth'}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            {firebaseUser ? 'Open Workspace' : 'Discover My Potential'}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function WorkspaceShell({
  title,
  breadcrumb,
  children,
}: {
  title: string;
  breadcrumb: string;
  children: React.ReactNode;
}) {
  const { workspace, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = workspace?.user?.role === 'admin';

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-[#090E21]">
        <div className="h-16 px-6 flex items-center border-b border-slate-800/80">
          <Link
            to="/dashboard"
            className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap"
          >
            VYORA
          </Link>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-indigo-950/90 text-cyan-300 border border-cyan-400/30'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-900/70'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-violet-950/80 text-violet-200 border border-violet-400/40'
                    : 'text-violet-300 hover:bg-slate-900/70'
                }`
              }
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span>Admin Console</span>
            </NavLink>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-3">
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-indigo-950/80 border border-violet-400/30 text-xs font-semibold text-slate-100 hover:border-cyan-400/50 transition-colors"
          >
            <Cpu className="w-4 h-4 text-cyan-300 shrink-0" />
            <span className="whitespace-nowrap">Growth Intelligence</span>
          </button>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate">
                {workspace?.user?.displayName || 'Explorer'}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {workspace?.user?.role || 'member'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-slate-800/80 bg-[#070B19]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 truncate">{breadcrumb}</p>
              <h1 className="text-base sm:text-lg font-semibold text-slate-100 truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-xs font-medium text-slate-200 hover:border-cyan-400/60 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span className="hidden sm:inline">Ask Growth AI</span>
              <span className="sm:hidden">AI</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-7 max-w-[1240px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-[#090E21] border-r border-slate-800 flex flex-col h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
              <span className="font-display text-lg font-bold text-slate-100">VYORA</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active
                        ? 'bg-indigo-950 text-cyan-300 border border-cyan-400/30'
                        : 'text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-violet-300 hover:bg-slate-900"
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Admin Console</span>
                </Link>
              )}
            </nav>
            <div className="p-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-sm text-slate-200 border border-slate-700"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      <GrowthAssistantPanel
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
      />
    </div>
  );
}
