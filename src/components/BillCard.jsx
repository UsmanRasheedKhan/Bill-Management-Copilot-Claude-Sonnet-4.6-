"use client";

import { useState } from "react";
import { format } from "date-fns";

const TYPE_META = {
  Electric: { icon: "⚡", cls: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  Sanitary: { icon: "🚿", cls: "bg-blue-100  text-blue-700  dark:bg-blue-900/30  dark:text-blue-400"  },
  Cement:   { icon: "🪨", cls: "bg-slate-100 text-slate-700 dark:bg-slate-700     dark:text-slate-300" },
  Labor:    { icon: "👷", cls: "bg-green-100 text-green-700 dark:bg-green-900/30  dark:text-green-400" },
  Sand:     { icon: "🏖️", cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/30  dark:text-amber-400" },
  Bricks:   { icon: "🧱", cls: "bg-red-100   text-red-700   dark:bg-red-900/30    dark:text-red-400"   },
};

const DEFAULT_META = {
  icon: "📦",
  cls:  "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

const fmt = (n) =>
  (n || 0).toLocaleString("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: 2,
  });

export default function BillCard({ bill, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const meta = TYPE_META[bill.type] ?? DEFAULT_META;

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${bill.name}"?`)) return;
    setDeleting(true);
    try {
      await onDelete(bill.id);
    } catch {
      setDeleting(false);
    }
  };

  const dateStr = bill.timestamp
    ? format(new Date(bill.timestamp), "MMM dd, yyyy")
    : "—";

  return (
    <div className="card p-4 flex items-start gap-3.5 hover:shadow-md transition-shadow duration-200 animate-fade-in">
      {/* Type icon */}
      <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xl flex-shrink-0 shadow-sm">
        {meta.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Name + badge */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900 dark:text-white text-sm leading-snug truncate">
            {bill.name}
          </h3>
          <span className={`badge flex-shrink-0 ${meta.cls}`}>
            {bill.type}
          </span>
        </div>

        {/* Meta row */}
        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
          <span>{fmt(bill.unitCost)} × {(bill.quantity || 0).toLocaleString()}</span>
          <span aria-hidden className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
          <span>{dateStr}</span>
        </div>

        {/* Total + delete */}
        <div className="mt-2.5 flex items-center justify-between">
          <span className="text-base font-extrabold text-brand-500 tabular-nums">
            {fmt(bill.total)}
          </span>
          <button
            onClick={handleDelete}
            disabled={deleting}
            aria-label="Delete bill"
            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
          >
            {deleting
              ? <span className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin inline-block" />
              : "🗑️"
            }
          </button>
        </div>
      </div>
    </div>
  );
}
