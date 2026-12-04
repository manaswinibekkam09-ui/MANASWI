import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import { PublicHeader } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { firebaseUser, workspace, workspaceLoading, signInWithGoogle } = useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (firebaseUser && workspace && !workspaceLoading) {
      if (!workspace.user.onboardingCompleted) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [firebaseUser, workspace, workspaceLoading, navigate]);

  const handleGoogleSignIn = async () => {
    setError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sign-in did not complete. Please verify popups are allowed.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen vyora-gradient-subtle text-slate-100 flex flex-col">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md vyora-surface-elevated rounded-2xl p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-cyan-300">
              Secure Workspace Access
            </p>
            <h1 className="text-2xl font-bold text-slate-50 tracking-tight">
              Enter your VYORA ecosystem
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Sign in with Google to initialize your Potential DNA, Skill Proof Engine, and Growth Memory backed by Cloud SQL.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 p-3.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn || workspaceLoading}
            className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-sm hover:bg-cyan-300 disabled:opacity-50 transition-colors"
          >
            <span>
              {signingIn || workspaceLoading
                ? 'Authenticating session...'
                : 'Continue with Google'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-4 border-t border-slate-800/80 space-y-2.5 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>Tokens stay in memory and are verified server-side on every request.</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-violet-300 shrink-0" />
              <span>Full JSON data export and permanent account deletion in Settings.</span>
            </div>
          </div>

          <div className="pt-2 text-center">
            <Link to="/" className="text-xs text-slate-400 hover:text-slate-200">
              Return to VYORA overview
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
