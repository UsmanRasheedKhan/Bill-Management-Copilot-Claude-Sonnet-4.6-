"use client";

import { useState, useEffect, useCallback } from "react";
import { subscribeToBills, addBill, deleteBill } from "@/lib/firestore";

/**
 * useBills — real-time Firestore hook
 *
 * Returns:
 *   bills        – live array of all bill documents (newest first)
 *   loading      – true on first load
 *   error        – string if Firestore fails (e.g. env vars not set)
 *   createBill   – async (data) → void
 *   removeBill   – async (id)   → void
 */
export function useBills() {
  const [bills,   setBills]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const unsub = subscribeToBills(
      (data) => {
        setBills(data);
        setLoading(false);
      },
      (err) => {
        setError(
          err.code === "permission-denied"
            ? "Firestore permission denied — check your security rules."
            : "Could not connect to Firebase. Verify your .env.local config."
        );
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const createBill = useCallback(async (data) => {
    await addBill(data);
  }, []);

  const removeBill = useCallback(async (id) => {
    await deleteBill(id);
  }, []);

  return { bills, loading, error, createBill, removeBill };
}
