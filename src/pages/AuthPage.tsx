import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useDocumentMeta } from "../lib/useDocumentMeta";

function formatAuthError(err: unknown): string {
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code?: string }).code)
      : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Password should be at least 6 characters long.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/popup-closed-by-user":
      return "Google sign-in popup was closed before completing.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Console → Authentication → Settings.";
    default:
      return err instanceof Error
        ? err.message.replace(/^Firebase:\s*/i, "")
        : "Authentication failed. Please try again.";
  }
}

export const AuthPage: React.FC = () => {
  const {
    user,
    loading,
    isDemoMode,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
    enterDemoMode,
  } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useDocumentMeta(
    mode === "signup"
      ? "Create Account — Portfolio Studio"
      : mode === "reset"
        ? "Reset Password — Portfolio Studio"
        : "Sign In — Portfolio Studio"
  );

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const switchMode = (next: "signin" | "signup" | "reset") => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      if (mode === "reset") {
        await resetPassword(email);
        setNotice(
          isDemoMode
            ? "Demo Mode active — no reset email sent."
            : "Password reset link sent! Check your inbox (and spam folder)."
        );
      } else if (mode === "signup") {
        await signUp(name, email, password);
        navigate("/dashboard");
      } else {
        await signIn(email, password);
        navigate("/dashboard");
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      navigate("/dashboard");
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = () => {
    enterDemoMode();
    navigate("/dashboard");
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-bg px-4 py-12 text-ink-body">
      <div
        className="bg-dot-grid pointer-events-none fixed inset-0 opacity-35 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_30%,transparent_100%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-[-8rem] left-1/2 h-[22rem] w-[38rem] -translate-x-1/2 rounded-full bg-accent/10 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to home</span>
        </Link>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-2xl">
          <div className="border-b border-white/8 p-6 pb-5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-accent/35 bg-accent/12 font-mono text-xs font-bold text-accent">
                PS
              </span>
              <div>
                <h1 className="font-display text-lg font-semibold text-ink">
                  {mode === "signup"
                    ? "Create your Studio"
                    : mode === "reset"
                      ? "Reset your password"
                      : "Welcome back"}
                </h1>
                <p className="text-xs text-ink-muted">
                  {mode === "signup"
                    ? "Claim your username and launch in under a minute."
                    : mode === "reset"
                      ? "We'll email you a link to reset your password."
                      : "Sign in to manage and publish your portfolio."}
                </p>
              </div>
            </div>

            {mode !== "reset" && (
              <div className="mt-5 grid grid-cols-2 rounded-xl border border-white/8 bg-bg p-1 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className={`rounded-lg py-2 transition ${
                    mode === "signin"
                      ? "bg-surface-elevated text-ink shadow"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={`rounded-lg py-2 transition ${
                    mode === "signup"
                      ? "bg-surface-elevated text-ink shadow"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          <div className="p-6">
            {isDemoMode && (
              <div className="mb-5 rounded-xl border border-amber-400/30 bg-amber-400/8 p-3.5 text-xs text-amber-200">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <div>
                    <p className="font-semibold text-amber-200">
                      Firebase not configured yet
                    </p>
                    <p className="mt-1 leading-relaxed text-amber-200/80">
                      Running in local Demo Mode. Add your{" "}
                      <code className="font-mono">VITE_FIREBASE_*</code> keys in{" "}
                      <code className="font-mono">.env</code> to enable real cloud
                      accounts.
                    </p>
                    <button
                      type="button"
                      onClick={handleDemo}
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-amber-300 px-3 py-1.5 text-[11px] font-semibold text-bg transition hover:bg-amber-200"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Enter Demo Studio</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {error}
              </div>
            )}

            {notice && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-accent/35 bg-accent/10 px-3.5 py-2.5 text-xs text-ink">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{notice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required={!isDemoMode}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Shubham Chaubey"
                    className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink">
                  Email
                </label>
                <input
                  type="email"
                  required={!isDemoMode || mode === "reset"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
                />
              </div>

              {mode !== "reset" && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-xs font-medium text-ink">
                      Password
                    </label>
                    {mode === "signin" && !isDemoMode && (
                      <button
                        type="button"
                        onClick={() => switchMode("reset")}
                        className="text-[11px] font-medium text-accent hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    required={!isDemoMode}
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-semibold text-bg transition hover:bg-accent-dim disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {mode === "reset"
                    ? "Send Reset Link"
                    : isDemoMode
                      ? "Open Demo Studio"
                      : mode === "signin"
                        ? "Sign In"
                        : "Create Account"}
                </span>
              </button>
            </form>

            {mode === "reset" ? (
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="mt-4 w-full text-center text-xs font-medium text-ink-muted hover:text-ink"
              >
                ← Back to sign in
              </button>
            ) : (
              !isDemoMode && (
                <>
                  <div className="my-5 flex items-center gap-3 text-[11px] text-ink-muted">
                    <div className="h-px flex-1 bg-white/10" />
                    <span>or continue with</span>
                    <div className="h-px flex-1 bg-white/10" />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogle}
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/12 bg-surface-elevated py-2.5 text-sm font-medium text-ink transition hover:border-white/25 hover:bg-white/8 disabled:opacity-60"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                      />
                    </svg>
                    <span>Google</span>
                  </button>
                </>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
