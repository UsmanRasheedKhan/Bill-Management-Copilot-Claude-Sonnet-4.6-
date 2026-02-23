"use client";

import { useState, useEffect } from "react";

const DEFAULT_TYPES = ["Electric", "Sanitary", "Cement", "Labor", "Sand", "Bricks"];

const STORAGE_KEY = "cbm-custom-types";

export default function BillForm({ onSubmit }) {
  const [form, setForm] = useState({
    name: "", type: "", unitCost: "", quantity: "",
  });

  const [total,        setTotal]        = useState(0);
  const [types,        setTypes]        = useState(DEFAULT_TYPES);
  const [isCustom,     setIsCustom]     = useState(false);
  const [customInput,  setCustomInput]  = useState("");
  const [loading,      setLoading]      = useState(false);
  const [success,      setSuccess]      = useState(false);
  const [error,        setError]        = useState("");

  // Load persisted custom types
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (saved.length) setTypes([...DEFAULT_TYPES, ...saved]);
    } catch {}
  }, []);

  // ── Real-time total calculation ─────────────────────────────────────
  useEffect(() => {
    const cost = parseFloat(form.unitCost)  || 0;
    const qty  = parseFloat(form.quantity)  || 0;
    setTotal(cost * qty);
  }, [form.unitCost, form.quantity]);

  // ── Helpers ─────────────────────────────────────────────────────────
  const set = (field) => (e) =>
    setForm((p) => ({ ...p, [field]: e.target.value }));

  const handleTypeSelect = (e) => {
    if (e.target.value === "__custom__") {
      setIsCustom(true);
      setForm((p) => ({ ...p, type: "" }));
    } else {
      setIsCustom(false);
      setForm((p) => ({ ...p, type: e.target.value }));
    }
  };

  const saveCustomType = () => {
    const t = customInput.trim();
    if (!t) return;
    const updated = types.includes(t) ? types : [...types, t];
    setTypes(updated);
    const custom = updated.filter((x) => !DEFAULT_TYPES.includes(x));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
    setForm((p) => ({ ...p, type: t }));
    setIsCustom(false);
    setCustomInput("");
  };

  // ── Submit ──────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim())        return setError("Item name is required.");
    if (!form.type)                return setError("Please select a type.");
    if (!form.unitCost || parseFloat(form.unitCost) <= 0)
                                   return setError("Unit cost must be greater than 0.");
    if (!form.quantity || parseFloat(form.quantity) <= 0)
                                   return setError("Quantity must be greater than 0.");

    setLoading(true);
    try {
      await onSubmit({
        name:     form.name.trim(),
        type:     form.type,
        unitCost: parseFloat(form.unitCost),
        quantity: parseFloat(form.quantity),
        total,
      });
      setForm({ name: "", type: "", unitCost: "", quantity: "" });
      setTotal(0);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Failed to save. Check your Firebase connection.");
    } finally {
      setLoading(false);
    }
  };

  const totalFormatted = total.toLocaleString("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: 2,
  });

  return (
    <div className="card p-5 sm:p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-6">
        <div className="w-9 h-9 rounded-xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center text-lg">
          📋
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">New Bill Entry</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Fill in the details below</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>

        {/* Item Name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Item Name <span className="text-brand-500">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={set("name")}
            placeholder="e.g. Main Hall Wiring, Foundation Cement…"
            className="input-base"
            autoComplete="off"
          />
        </div>

        {/* Type Dropdown */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Item Type <span className="text-brand-500">*</span>
          </label>
          <select
            value={isCustom ? "__custom__" : form.type}
            onChange={handleTypeSelect}
            className="input-base"
          >
            <option value="">— Select a category —</option>
            {types.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
            <option value="__custom__">✏️  Add New Type…</option>
          </select>

          {/* Inline custom type input */}
          {isCustom && (
            <div className="mt-2.5 flex gap-2 animate-slide-up">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), saveCustomType())}
                placeholder="Type new category name…"
                autoFocus
                className="input-base flex-1"
              />
              <button
                type="button"
                onClick={saveCustomType}
                className="btn-primary px-4 py-3 text-sm"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => { setIsCustom(false); setCustomInput(""); }}
                className="px-3 py-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-600 transition text-sm"
              >
                ✕
              </button>
            </div>
          )}

          {/* Custom type badge */}
          {!isCustom && form.type && !DEFAULT_TYPES.includes(form.type) && (
            <p className="mt-1.5 text-[11px] text-brand-500 flex items-center gap-1">
              <span>✅</span> Custom type saved to this session
            </p>
          )}
        </div>

        {/* Unit Cost + Quantity */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Unit Cost ($) <span className="text-brand-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm font-medium">
                $
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.unitCost}
                onChange={set("unitCost")}
                placeholder="0.00"
                className="input-base pl-8"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Quantity <span className="text-brand-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.quantity}
              onChange={set("quantity")}
              placeholder="0"
              className="input-base"
            />
          </div>
        </div>

        {/* Live Total */}
        <div
          className={`rounded-2xl p-4 flex items-center justify-between transition-all duration-300 ${
            total > 0
              ? "bg-gradient-to-r from-brand-500 to-brand-600 shadow-lg shadow-brand-500/25"
              : "bg-slate-100 dark:bg-slate-700/50"
          }`}
        >
          <div>
            <p className={`text-xs font-medium ${total > 0 ? "text-brand-100" : "text-slate-500 dark:text-slate-400"}`}>
              Calculated Total
            </p>
            <p className={`text-[10px] mt-0.5 ${total > 0 ? "text-brand-200" : "text-slate-400"}`}>
              Unit Cost × Quantity
            </p>
          </div>
          <span className={`text-2xl font-extrabold tabular-nums ${total > 0 ? "text-white" : "text-slate-400 dark:text-slate-500"}`}>
            {totalFormatted}
          </span>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm animate-fade-in">
            <span className="mt-0.5 flex-shrink-0">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/50 text-green-600 dark:text-green-400 rounded-xl px-4 py-3 text-sm animate-fade-in">
            <span>✅</span>
            <span>Bill saved successfully!</span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || total <= 0}
          className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2.5"
        >
          {loading ? (
            <>
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <span>💾</span>
              Save Bill Entry
            </>
          )}
        </button>
      </form>
    </div>
  );
}
