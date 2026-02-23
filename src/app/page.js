"use client";

import { useState, useMemo, useCallback } from "react";
import Navbar        from "@/components/Navbar";
import AuthWrapper   from "@/components/AuthWrapper";
import BillForm      from "@/components/BillForm";
import BillList      from "@/components/BillList";
import DateFilter    from "@/components/DateFilter";
import MonthlyReport from "@/components/MonthlyReport";
import PDFExport     from "@/components/PDFExport";
import { useBills }  from "@/hooks/useBills";

// ── Tab config ────────────────────────────────────────────────────────────
const TABS = [
  { id: "overview", label: "Overview",  icon: "📊" },
  { id: "add",      label: "Add Bill",  icon: "➕" },
];

export default function DashboardPage() {
  const [activeTab, setActiveTab]   = useState("overview");
  const [filters,   setFilters]     = useState({});

  // ── Firestore real-time data ─────────────────────────────────────────
  const { bills, loading, error, createBill, removeBill } = useBills();

  // ── Client-side date filtering (no extra Firestore reads) ────────────
  const filteredBills = useMemo(() => {
    const { startDate, endDate } = filters;
    if (!startDate || !endDate) return bills;
    return bills.filter((b) => {
      if (!b.timestamp) return false;
      const t = new Date(b.timestamp);
      return t >= startDate && t <= endDate;
    });
  }, [bills, filters]);

  const totalAmount = useMemo(
    () => filteredBills.reduce((s, b) => s + (b.total || 0), 0),
    [filteredBills]
  );

  const dateRange = useMemo(
    () => (filters.startDate ? { start: filters.startDate, end: filters.endDate } : null),
    [filters]
  );

  // ── Handlers ─────────────────────────────────────────────────────────
  const handleFilterChange = useCallback((f) => setFilters(f), []);

  const handleBillSubmit = useCallback(
    async (data) => {
      await createBill(data);
      setActiveTab("overview"); // auto-switch to overview after save
    },
    [createBill]
  );

  // ── Sidebar (always rendered, conditionally visible) ─────────────────
  const sidebar = (
    <div className="space-y-4">
      <MonthlyReport bills={bills} />
      <DateFilter    onFilterChange={handleFilterChange} />
      <PDFExport     bills={filteredBills} dateRange={dateRange} />
    </div>
  );

  // ── Bill history panel ────────────────────────────────────────────────
  const historyPanel = (
    <div className="card p-5 shadow-sm">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-lg">
          📜
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Bill History</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {filters.startDate ? "Filtered view" : "All entries"}
          </p>
        </div>
        {/* Filter active indicator */}
        {filters.startDate && (
          <span className="ml-auto badge bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400">
            Filtered
          </span>
        )}
      </div>
      <BillList
        bills={filteredBills}
        loading={loading}
        error={error}
        onDelete={removeBill}
        totalAmount={totalAmount}
      />
    </div>
  );

  return (
    <AuthWrapper>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Navbar />

        {/* ── Mobile tab bar ──────────────────────────────────────────── */}
        <div className="lg:hidden sticky top-14 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-6xl mx-auto px-4 flex">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-brand-500 text-brand-500"
                    : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Main content ────────────────────────────────────────────── */}
        <main className="max-w-6xl mx-auto px-4 py-5 pb-10">
          <div className="lg:grid lg:grid-cols-3 lg:gap-6">

            {/* ── Left / main column: BillForm + BillList ────────────── */}
            {/*   Mobile: visible only on "add" tab                        */}
            {/*   Desktop: always visible (col-span-2)                     */}
            <div
              className={`lg:col-span-2 space-y-5 ${
                activeTab === "add" ? "block" : "hidden lg:block"
              }`}
            >
              <BillForm onSubmit={handleBillSubmit} />

              {/* History shown in main area on desktop */}
              <div className="hidden lg:block">{historyPanel}</div>
            </div>

            {/* ── Right / sidebar column ─────────────────────────────── */}
            {/*   Mobile: visible only on "overview" tab (includes list)   */}
            {/*   Desktop: always visible (col-span-1)                     */}
            <div
              className={`space-y-4 ${
                activeTab === "overview" ? "block" : "hidden lg:block"
              }`}
            >
              {sidebar}

              {/* History shown in overview section on mobile */}
              <div className="lg:hidden">{historyPanel}</div>
            </div>
          </div>
        </main>
      </div>
    </AuthWrapper>
  );
}
