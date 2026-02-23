"use client";

import { useTheme } from "@/context/ThemeContext";
import { useAuth  } from "@/context/AuthContext";

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { user, signOut }       = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">

        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-md shadow-brand-500/30 text-base">
            🏗️
          </div>
          <div className="leading-none">
            <p className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
              Construction Bills
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              Management System
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-base"
          >
            {isDark ? "☀️" : "🌙"}
          </button>

          {/* User avatar */}
          {user && (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex flex-col items-end leading-none">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {user.displayName}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  {user.role}
                </span>
              </div>
              <button
                onClick={signOut}
                title="Sign out"
                className="w-9 h-9 rounded-full bg-brand-500 hover:bg-brand-600 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-brand-500/30 transition-colors"
              >
                {user.displayName?.charAt(0).toUpperCase() || "U"}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
