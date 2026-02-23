"use client";

/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  AUTH CONTEXT — Dummy Auth Wrapper                               ║
 * ║                                                                  ║
 * ║  Currently uses a hard-coded demo user so you can develop        ║
 * ║  without a real login flow.                                      ║
 * ║                                                                  ║
 * ║  To swap in Firebase Google Auth, replace signIn / signOut with: ║
 * ║                                                                  ║
 * ║    import { GoogleAuthProvider, signInWithPopup,                 ║
 * ║             signOut as fbSignOut, onAuthStateChanged }           ║
 * ║             from 'firebase/auth';                                ║
 * ║    import { getFirebaseAuth } from '@/lib/firebase';             ║
 * ║                                                                  ║
 * ║    const provider = new GoogleAuthProvider();                    ║
 * ║    const auth    = getFirebaseAuth();                            ║
 * ║    const signIn  = () => signInWithPopup(auth, provider);        ║
 * ║    const signOut = () => fbSignOut(auth);                        ║
 * ║    useEffect(() => onAuthStateChanged(auth, setUser), []);       ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

import { createContext, useContext, useState } from "react";

const DEMO_USER = {
  uid: "demo-user-001",
  displayName: "Site Manager",
  email: "manager@construction.com",
  photoURL: null,
  role: "admin",
};

const AuthContext = createContext({
  user: null,
  loading: false,
  signIn: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }) {
  // ── Change to `useState(null)` to require login on every visit ──
  const [user, setUser] = useState(DEMO_USER);
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    setLoading(true);
    // TODO: replace with Firebase Google sign-in
    await new Promise((r) => setTimeout(r, 600)); // simulate network
    setUser(DEMO_USER);
    setLoading(false);
  };

  const signOut = async () => {
    setLoading(true);
    // TODO: replace with Firebase signOut
    await new Promise((r) => setTimeout(r, 300));
    setUser(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
