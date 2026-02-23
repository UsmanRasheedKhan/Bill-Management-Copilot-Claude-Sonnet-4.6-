/**
 * Firestore Data Layer — bills collection
 *
 * Schema (bills/{id}):
 *   id          – auto-generated document ID
 *   name        – string   – item description
 *   type        – string   – category (Electric, Cement, …)
 *   unitCost    – number   – cost per unit
 *   quantity    – number   – number of units
 *   total       – number   – unitCost × quantity (stored for fast queries)
 *   timestamp   – Timestamp – Firestore server timestamp
 */

import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

const COLLECTION = "bills";

// ── Add ──────────────────────────────────────────────────────────────────
export const addBill = async (data) => {
  const docRef = await addDoc(collection(db, COLLECTION), {
    name:      data.name,
    type:      data.type,
    unitCost:  data.unitCost,
    quantity:  data.quantity,
    total:     data.total,
    timestamp: serverTimestamp(),
  });
  return docRef.id;
};

// ── Delete ───────────────────────────────────────────────────────────────
export const deleteBill = async (id) => {
  await deleteDoc(doc(db, COLLECTION, id));
};

// ── Real-time subscription (all bills, ordered newest-first) ─────────────
export const subscribeToBills = (callback, onError) => {
  const q = query(collection(db, COLLECTION), orderBy("timestamp", "desc"));

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const bills = snapshot.docs.map((d) => ({
        id:        d.id,
        ...d.data(),
        // Convert Firestore Timestamp → JS Date safely
        timestamp: d.data().timestamp instanceof Timestamp
          ? d.data().timestamp.toDate()
          : d.data().timestamp ?? null,
      }));
      callback(bills);
    },
    (err) => {
      console.error("[Firestore] subscription error:", err);
      onError?.(err);
    }
  );

  return unsubscribe;
};
