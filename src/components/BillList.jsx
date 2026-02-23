"use client";

import BillCard from "./BillCard";

// ── Loading skeleton ──────────────────────────────────────────────────────
function Skeleton() {
  return (
    <div className="card p-4 flex items-start gap-3.5 animate-pulse">
      <div className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-700 flex-shrink-0" />
      <div className="flex-1 space-y-2.5">
        <div className="flex justify-between gap-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-md w-2/3" />
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-full w-16" />
        </div>
        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-md w-1/2" />
        <div className="flex justify-between">
          <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded-md w-20" />
          <div className="h-6 w-6 bg-slate-200 dark:bg-slate-700 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export default function BillList({ bills, loading, error, onDelete, totalAmount }) {

  /* ── Error state ────────────────────────────────────────────────── */
  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/10 p-5 text-center">
        <p className="text-3xl mb-2">⚠️</p>
        <p className="font-semibold text-red-600 dark:text-red-400 text-sm">Firebase Error</p>
        <p className="text-red-500 dark:text-red-500 text-xs mt-1">{error}</p>
      </div>
    );
  }

  /* ── Loading state ──────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => <Skeleton key={i} />)}
      </div>
    );
  }

  /* ── Empty state ────────────────────────────────────────────────── */
  if (!bills.length) {
    return (
      <div className="text-center py-10 space-y-3">
        <div className="text-5xl">🏗️</div>
        <div>
          <p className="font-semibold text-slate-700 dark:text-slate-300">No bills found</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Start by adding your first bill entry
          </p>
        </div>
      </div>
    );
  }

  /* ── List ───────────────────────────────────────────────────────── */
  const totalFmt = totalAmount.toLocaleString("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: 2,
  });

  return (
    <div>
      {/* Summary bar */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          {bills.length} item{bills.length !== 1 ? "s" : ""}
        </span>
        <span className="text-sm font-bold text-brand-500 tabular-nums">
          {totalFmt}
        </span>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {bills.map((bill) => (
          <BillCard key={bill.id} bill={bill} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}
