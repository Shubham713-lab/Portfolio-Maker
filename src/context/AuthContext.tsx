import React, { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "../lib/firebase";
import { DEMO_USER_ID } from "../lib/defaults";

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  isDemo: boolean;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  deleteAuthAccount: () => Promise<void>;
  enterDemoMode: () => void;
  signOut: () => Promise<void>;
}

const DEMO_SESSION_KEY = "portfolio_maker_demo_session";

const AuthContext = createContext<AuthContextValue | null>(null);

function toAppUser(fbUser: User): AppUser {
  return {
    uid: fbUser.uid,
    email: fbUser.email,
    displayName: fbUser.displayName,
    photoURL: fbUser.photoURL,
    emailVerified: fbUser.emailVerified,
    isDemo: false,
  };
}

function makeDemoUser(): AppUser {
  return {
    uid: DEMO_USER_ID,
    email: "alex@example.com",
    displayName: "Alex Rivera",
    photoURL: null,
    emailVerified: true,
    isDemo: true,
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      const hasDemo = localStorage.getItem(DEMO_SESSION_KEY) === "1";
      setUser(hasDemo ? makeDemoUser() : null);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setUser(toAppUser(fbUser));
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      localStorage.setItem(DEMO_SESSION_KEY, "1");
      setUser(makeDemoUser());
      return;
    }
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (name: string, email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      localStorage.setItem(DEMO_SESSION_KEY, "1");
      setUser({ ...makeDemoUser(), displayName: name || "Alex Rivera", email });
      return;
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
      setUser(toAppUser({ ...cred.user, displayName: name.trim() } as User));
    }
  };

  const signInWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      localStorage.setItem(DEMO_SESSION_KEY, "1");
      setUser(makeDemoUser());
      return;
    }
    await signInWithPopup(auth, googleProvider);
  };

  const resetPassword = async (email: string) => {
    if (!isFirebaseConfigured || !auth) return;
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerification = async () => {
    if (!isFirebaseConfigured || !auth || !auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  };

  const deleteAuthAccount = async () => {
    localStorage.removeItem(DEMO_SESSION_KEY);
    if (isFirebaseConfigured && auth && auth.currentUser) {
      await deleteUser(auth.currentUser);
    }
    setUser(null);
  };

  const enterDemoMode = () => {
    localStorage.setItem(DEMO_SESSION_KEY, "1");
    setUser(makeDemoUser());
  };

  const signOut = async () => {
    localStorage.removeItem(DEMO_SESSION_KEY);
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode: !isFirebaseConfigured,
        signIn,
        signUp,
        signInWithGoogle,
        resetPassword,
        resendVerification,
        deleteAuthAccount,
        enterDemoMode,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
