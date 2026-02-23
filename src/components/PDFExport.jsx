"use client";

import { useState } from "react";
import { viewPDF, downloadPDF } from "@/lib/pdfGenerator";

export default function PDFExport({ bills, dateRange }) {
  const [viewLoading, setViewLoading]     = useState(false);
  const [downloadLoading, setDownLoading] = useState(false);
  const [lastGenerated, setLastGenerated] = useState(null);

  const opts = { bills, dateRange };

  const handleView = async () => {
    setViewLoading(true);
    try {
      await viewPDF(opts);
      setLastGenerated(new Date());
    } catch (e) {
      console.error("PDF error:", e);
    } finally {
      setViewLoading(false);
    }
  };

  const handleDownload = async () => {
    setDownLoading(true);
    try {
      await downloadPDF(opts);
      setLastGenerated(new Date());
    } catch (e) {
      console.error("PDF error:", e);
    } finally {
      setDownLoading(false);
    }
  };

  const disabled = bills.length === 0;

  return (
    <div className="card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <span>📄</span> Export Statement
        </h3>
        <span className="badge bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
          {bills.length} item{bills.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Info strip */}
      {dateRange && (
        <div className="flex items-center gap-2 bg-brand-50 dark:bg-brand-900/20 rounded-xl px-3 py-2 text-xs text-brand-600 dark:text-brand-400">
          <span>📅</span>
          <span className="font-medium">
            Filtered period selected — PDF will reflect date range
          </span>
        </div>
      )}

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleView}
          disabled={disabled || viewLoading}
          className="btn-outline py-3.5 text-sm flex items-center justify-center gap-2"
        >
          {viewLoading ? (
            <span className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <span>👁️</span>
          )}
          View PDF
        </button>

        <button
          onClick={handleDownload}
          disabled={disabled || downloadLoading}
          className="btn-primary py-3.5 text-sm flex items-center justify-center gap-2"
        >
          {downloadLoading ? (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span>⬇️</span>
          )}
          Download
        </button>
      </div>

      {/* Empty hint / last-generated notice */}
      {disabled ? (
        <p className="text-center text-xs text-slate-400 dark:text-slate-500">
          Add bills to generate a PDF statement
        </p>
      ) : lastGenerated ? (
        <p className="text-center text-[11px] text-green-500 dark:text-green-400">
          ✅ Generated at {lastGenerated.toLocaleTimeString()}
        </p>
      ) : (
        <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
          Professional "Construction Statement" format with grand total
        </p>
      )}
    </div>
  );
}
