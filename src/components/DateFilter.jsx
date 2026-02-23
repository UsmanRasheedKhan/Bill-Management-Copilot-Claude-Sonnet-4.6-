"use client";

import { useState } from "react";
import { format, subDays, startOfMonth, endOfMonth, subMonths } from "date-fns";

const PRESETS = [
  {
    label: "Today",
    get: () => ({ start: new Date(), end: new Date() }),
  },
  {
    label: "Last 7 Days",
    get: () => ({ start: subDays(new Date(), 6), end: new Date() }),
  },
  {
    label: "Last 30 Days",
    get: () => ({ start: subDays(new Date(), 29), end: new Date() }),
  },
  {
    label: "This Month",
    get: () => ({ start: startOfMonth(new Date()), end: endOfMonth(new Date()) }),
  },
  {
    label: "Last Month",
    get: () => ({
      start: startOfMonth(subMonths(new Date(), 1)),
      end:   endOfMonth(subMonths(new Date(), 1)),
    }),
  },
];

export default function DateFilter({ onFilterChange }) {
  const [from,   setFrom]   = useState("");
  const [to,     setTo]     = useState("");
  const [active, setActive] = useState(null);

  const applyRange = (start, end) => {
    const endOfDay = new Date(end);
    endOfDay.setHours(23, 59, 59, 999);
    onFilterChange({ startDate: start, endDate: endOfDay });
  };

  const applyPreset = (preset, idx) => {
    const { start, end } = preset.get();
    setFrom(format(start, "yyyy-MM-dd"));
    setTo(format(end,   "yyyy-MM-dd"));
    setActive(idx);
    applyRange(start, end);
  };

  const applyCustom = () => {
    if (!from || !to) return;
    setActive(null);
    applyRange(new Date(from), new Date(to));
  };

  const clear = () => {
    setFrom("");
    setTo("");
    setActive(null);
    onFilterChange({});
  };

  return (
    <div className="card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <span>📅</span> Date Filter
        </h3>
        {(from || to || active !== null) && (
          <button
            onClick={clear}
            className="text-xs text-brand-500 hover:text-brand-600 font-medium"
          >
            Clear
          </button>
        )}
      </div>

      {/* Quick presets */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p, i) => (
          <button
            key={p.label}
            onClick={() => applyPreset(p, i)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              active === i
                ? "bg-brand-500 text-white shadow-sm shadow-brand-500/30"
                : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Custom range */}
      <div className="space-y-3">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Custom range</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1 font-medium">From</label>
            <input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) => { setFrom(e.target.value); setActive(null); }}
              className="input-base py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1 font-medium">To</label>
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => { setTo(e.target.value); setActive(null); }}
              className="input-base py-2.5 text-sm"
            />
          </div>
        </div>
        <button
          onClick={applyCustom}
          disabled={!from || !to}
          className="btn-primary w-full py-2.5 text-sm"
        >
          Apply Range
        </button>
      </div>
    </div>
  );
}
