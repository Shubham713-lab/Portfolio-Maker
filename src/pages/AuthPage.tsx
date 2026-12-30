import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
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
      ? "Create Account — Portlys"
      : mode === "reset"
        ? "Reset Password — Portlys"
        : "Sign In — Portlys"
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
    <div className="grid min-h-screen bg-bg text-ink-body lg:grid-cols-12">
      {/* Left Editorial Panel (Desktop) */}
      <div className="hidden flex-col justify-between border-r border-[#f1ece4]/10 bg-surface p-12 lg:col-span-6 lg:flex">
        <Link to="/" className="flex items-baseline gap-1">
          <span className="font-display text-3xl italic tracking-tight text-ink">
            Portlys
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        </Link>

        <div className="max-w-md space-y-6">
          <p className="font-display text-5xl leading-[1.05] tracking-tight text-ink">
            Your work deserves a room with <span className="italic text-accent">good light.</span>
          </p>
          <p className="text-sm leading-relaxed text-ink-muted">
            Write, arrange, switch between twelve crafted editions, and keep a
            single clean link alive forever—without rebuilding every time you
            ship something new.
          </p>
        </div>

        <p className="font-mono text-[11px] text-ink-muted">
          portlys.netlify.app/p/your-name
        </p>
      </div>

      {/* Right Sign-In Column */}
      <div className="flex flex-col justify-center px-5 py-12 sm:px-8 lg:col-span-6">
        <div className="mx-auto w-full max-w-sm">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-1.5 text-xs text-ink-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portlys</span>
          </Link>

          <h1 className="font-display text-4xl tracking-tight text-ink">
            {mode === "signup"
              ? "Claim your studio"
              : mode === "reset"
                ? "Reset password"
                : "Welcome back"}
          </h1>
          <p className="mt-1.5 text-xs text-ink-muted">
            {mode === "signup"
              ? "Create your account and publish in under a minute."
              : mode === "reset"
                ? "We'll email a secure reset link to your inbox."
                : "Sign in to edit and publish your portfolio."}
          </p>

          {mode !== "reset" && (
            <div className="mt-6 flex gap-6 border-b border-[#f1ece4]/10 text-xs">
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className={`border-b-2 pb-2.5 font-medium transition ${
                  mode === "signin"
                    ? "border-accent text-ink"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`border-b-2 pb-2.5 font-medium transition ${
                  mode === "signup"
                    ? "border-accent text-ink"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          <div className="mt-6">
            {isDemoMode && (
              <div className="mb-5 rounded-xl border border-accent/30 bg-accent/10 p-3.5 text-xs text-ink">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="font-medium">Local Demo Mode</p>
                    <p className="mt-1 text-ink-muted">
                      Add <code className="font-mono">VITE_FIREBASE_*</code> in{" "}
                      <code className="font-mono">.env</code> to connect cloud accounts.
                    </p>
                    <button
                      type="button"
                      onClick={handleDemo}
                      className="mt-2.5 rounded-full bg-accent px-3 py-1 text-[11px] font-medium text-[#13110f]"
                    >
                      Enter Demo Studio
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
                  <label className="mb-1.5 block text-xs text-ink-muted">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required={!isDemoMode}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Shubham Chaubey"
                    className="w-full rounded-xl border border-[#f1ece4]/12 bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs text-ink-muted">
                  Email
                </label>
                <input
                  type="email"
                  required={!isDemoMode || mode === "reset"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#f1ece4]/12 bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
                />
              </div>

              {mode !== "reset" && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-xs text-ink-muted">
                      Password
                    </label>
                    {mode === "signin" && !isDemoMode && (
                      <button
                        type="button"
                        onClick={() => switchMode("reset")}
                        className="text-[11px] text-accent hover:underline"
                      >
                        Forgot?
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
                    className="w-full rounded-xl border border-[#f1ece4]/12 bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-2.5 text-sm font-medium text-[#13110f] transition hover:bg-accent-dim disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {mode === "reset"
                    ? "Send Reset Link"
                    : isDemoMode
                      ? "Open Demo Studio"
                      : mode === "signin"
                        ? "Sign In"
                        : "Create Studio"}
                </span>
              </button>
            </form>

            {mode === "reset" ? (
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="mt-5 w-full text-center text-xs text-ink-muted hover:text-ink"
              >
                ← Back to sign in
              </button>
            ) : (
              !isDemoMode && (
                <>
                  <div className="my-5 flex items-center gap-3 text-[11px] text-ink-muted">
                    <div className="h-px flex-1 bg-[#f1ece4]/10" />
                    <span>or</span>
                    <div className="h-px flex-1 bg-[#f1ece4]/10" />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogle}
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#f1ece4]/15 bg-surface py-2.5 text-sm font-medium text-ink transition hover:border-[#f1ece4]/30 hover:bg-surface-elevated disabled:opacity-60"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" />
                    </svg>
                    <span>Continue with Google</span>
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
