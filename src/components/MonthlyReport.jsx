"use client";

import { useMemo } from "react";
import {
  startOfMonth, endOfMonth, subMonths, isWithinInterval, format,
} from "date-fns";

const fmt = (n) =>
  (n || 0).toLocaleString("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: 2,
  });

export default function MonthlyReport({ bills }) {
  const {
    curTotal, prevTotal, curCount, prevCount,
    change, pct, typeBreakdown,
  } = useMemo(() => {
    const now      = new Date();
    const curStart = startOfMonth(now);
    const curEnd   = endOfMonth(now);
    const prvStart = startOfMonth(subMonths(now, 1));
    const prvEnd   = endOfMonth(subMonths(now, 1));

    const curBills  = bills.filter((b) =>
      b.timestamp &&
      isWithinInterval(new Date(b.timestamp), { start: curStart, end: curEnd })
    );
    const prevBills = bills.filter((b) =>
      b.timestamp &&
      isWithinInterval(new Date(b.timestamp), { start: prvStart, end: prvEnd })
    );

    const curTotal  = curBills.reduce((s, b)  => s + (b.total || 0), 0);
    const prevTotal = prevBills.reduce((s, b) => s + (b.total || 0), 0);
    const change    = curTotal - prevTotal;
    const pct       = prevTotal > 0 ? ((change / prevTotal) * 100).toFixed(1) : null;

    // Spending breakdown by type (current month)
    const typeMap = {};
    curBills.forEach(({ type, total }) => {
      typeMap[type] = (typeMap[type] || 0) + (total || 0);
    });
    const typeBreakdown = Object.entries(typeMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    return {
      curTotal, prevTotal, curCount: curBills.length, prevCount: prevBills.length,
      change, pct, typeBreakdown,
    };
  }, [bills]);

  const up = change >= 0;
  const curMonthLabel  = format(new Date(), "MMMM yyyy");
  const prevMonthLabel = format(subMonths(new Date(), 1), "MMMM");

  return (
    <div className="space-y-3">
      {/* Row of two stat cards */}
      <div className="grid grid-cols-2 gap-3">

        {/* Current Month */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 p-4 text-white shadow-lg shadow-brand-500/20">
          <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full" />
          <div className="absolute -bottom-6 -left-4 w-24 h-24 bg-white/5 rounded-full" />
          <p className="text-brand-100 text-[11px] font-medium relative z-10">This Month</p>
          <p className="text-[10px] text-brand-200 mb-2 relative z-10 truncate">{curMonthLabel}</p>
          <p className="text-xl font-extrabold tabular-nums leading-none relative z-10 mb-1">
            {fmt(curTotal)}
          </p>
          <p className="text-[11px] text-brand-100 relative z-10">{curCount} bill{curCount !== 1 ? "s" : ""}</p>

          {pct !== null && (
            <div className={`mt-2 inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              up
                ? "bg-red-500/30 text-red-200"
                : "bg-green-500/30 text-green-200"
            } relative z-10`}>
              {up ? "↑" : "↓"} {Math.abs(pct)}% vs last month
            </div>
          )}
        </div>

        {/* Previous Month */}
        <div className="card p-4 flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Last Month</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mb-2 truncate">{prevMonthLabel}</p>
            <p className="text-xl font-extrabold tabular-nums text-slate-800 dark:text-white leading-none mb-1">
              {fmt(prevTotal)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {prevCount} bill{prevCount !== 1 ? "s" : ""}
            </p>
          </div>
          {change !== 0 && (
            <p className={`text-[11px] font-medium mt-2 ${up ? "text-red-500" : "text-green-500"}`}>
              {up ? "▲" : "▼"} {fmt(Math.abs(change))} {up ? "more" : "less"}
            </p>
          )}
        </div>
      </div>

      {/* Type breakdown bar */}
      {typeBreakdown.length > 0 && (
        <div className="card p-4 space-y-2.5">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
            This Month — By Category
          </p>
          {typeBreakdown.map(([type, amount]) => {
            const pctOfTotal = curTotal > 0 ? (amount / curTotal) * 100 : 0;
            return (
              <div key={type}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">{type}</span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">{fmt(amount)}</span>
                </div>
                <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full transition-all duration-700"
                    style={{ width: `${pctOfTotal.toFixed(1)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
