/**
 * Firebase SDK Initializer
 * ─────────────────────────
 * Reads config from environment variables (NEXT_PUBLIC_FIREBASE_*).
 * Copy `.env.local.example` → `.env.local` and fill in your credentials.
 */

import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Prevent duplicate app instantiation during hot-reload
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const db = getFirestore(app);

// Auth uses browser-only APIs — initialise lazily so the module is safe
// to import in Server Components and during `next build`.
let _auth = null;
const getFirebaseAuth = () => {
  if (!_auth) _auth = getAuth(app);
  return _auth;
};

export { app, db, getFirebaseAuth };
