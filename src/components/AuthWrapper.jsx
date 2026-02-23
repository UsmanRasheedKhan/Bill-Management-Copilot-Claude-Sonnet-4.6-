"use client";

import { useAuth } from "@/context/AuthContext";

export default function AuthWrapper({ children }) {
  const { user, loading, signIn } = useAuth();

  /* ── Loading splash ──────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center space-y-4 animate-fade-in">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-brand-500 flex items-center justify-center text-2xl shadow-xl shadow-brand-500/30">
            🏗️
          </div>
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  /* ── Unauthenticated — sign-in screen ──────────────────────────── */
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-brand-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="card p-8 text-center shadow-2xl animate-slide-up">
            <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-4xl mb-5 shadow-xl shadow-brand-500/30">
              🏗️
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">
              Construction Bills
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed">
              Track materials, labour &amp; costs in real-time. Export professional PDF statements in one click.
            </p>

            <button
              onClick={signIn}
              className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
            >
              <span className="text-xl">🔐</span>
              Sign In (Demo Mode)
            </button>

            <div className="mt-5 flex items-center gap-2 justify-center">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
              <span className="text-[11px] text-slate-400">or</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            </div>

            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-3 leading-relaxed">
              🔒 Firebase Google Auth is pre-wired.
              <br />
              Swap in real auth by editing{" "}
              <code className="text-brand-500">AuthContext.jsx</code>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ── Authenticated ───────────────────────────────────────────────── */
  return <>{children}</>;
}
