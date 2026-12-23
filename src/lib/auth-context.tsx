"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import {
  getFirebaseAuth,
  googleProvider,
  initAnalytics,
  isFirebaseConfigured,
} from "./firebase";

/** Name + photo of the account signed in on the last visit, kept so the header can show it at once. */
export type UserHint = { displayName: string | null; photoURL: string | null };
const HINT_KEY = "minisites:me";

function readHint(): UserHint | null {
  try {
    const raw = localStorage.getItem(HINT_KEY);
    if (!raw) return null;
    const h = JSON.parse(raw) as Partial<UserHint>;
    return { displayName: h.displayName ?? null, photoURL: h.photoURL ?? null };
  } catch {
    return null;
  }
}

/** Keeps the hint and the <html class="ms-in"> flag (see the boot script in app/layout.tsx) in step. */
function writeHint(user: User | null) {
  try {
    if (user) localStorage.setItem(HINT_KEY, JSON.stringify({ displayName: user.displayName, photoURL: user.photoURL }));
    else localStorage.removeItem(HINT_KEY);
  } catch {
    /* storage off: the header just waits for Firebase */
  }
  (window as Window & { __msIn?: boolean }).__msIn = !!user;
  document.documentElement.classList.toggle("ms-in", !!user);
}

interface AuthContextValue {
  user: User | null;
  /** While Firebase is still loading: the account from the last visit (null once Firebase answers). */
  hint: UserHint | null;
  loading: boolean;
  configured: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Only "loading" while we actually wait for Firebase to report auth state.
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [hint, setHint] = useState<UserHint | null>(null);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setHint(readHint());
    const unsubscribe = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setHint(null);
      setLoading(false);
      writeHint(current);
    });
    void initAnalytics();
    return () => unsubscribe();
  }, []);

  const requireAuth = () => {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error(
        "Firebase is not configured. Add your keys to .env.local."
      );
    }
    return auth;
  };

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(requireAuth(), googleProvider);
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      await signInWithEmailAndPassword(requireAuth(), email.trim(), password);
    },
    []
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const auth = requireAuth();
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
        // Reflect the new display name immediately in the UI.
        setUser({ ...cred.user });
        writeHint(cred.user);
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await fbSignOut(auth);
  }, []);

  const value = useMemo(
    () => ({
      user,
      hint,
      loading,
      configured: isFirebaseConfigured,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      signOut,
    }),
    [user, hint, loading, signInWithGoogle, signInWithEmail, signUpWithEmail, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
