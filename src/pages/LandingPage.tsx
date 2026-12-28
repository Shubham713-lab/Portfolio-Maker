import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Code2,
  ExternalLink,
  FileJson,
  Globe,
  Layers,
  Palette,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { THEME_PRESETS } from "../lib/defaults";
import { isFirebaseConfigured } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { useDocumentMeta } from "../lib/useDocumentMeta";

const FEATURES = [
  {
    icon: Layers,
    title: "Structured Admin Studio",
    description:
      "Manage projects, credentials, skills, and bio from a fast dark-mode dashboard inspired by modern developer tooling.",
  },
  {
    icon: Palette,
    title: "12 Templates & 6 Layouts",
    description:
      "Choose from Left, Centered, Bento Grid, Sticky Split Sidebar, Newspaper Broadsheet, and Showcase Split layouts—plus custom fonts, card styles, and accent colors.",
  },
  {
    icon: Globe,
    title: "Live Public URLs",
    description:
      "Publish straight to /p/your-username with toggleable visibility so you can draft privately before going live.",
  },
  {
    icon: FileJson,
    title: "JSON Import & Export",
    description:
      "Own your data completely. Export backups or import existing Portfolio Admin Studio JSON files in one click.",
  },
  {
    icon: Award,
    title: "Credentials & Achievements",
    description:
      "Highlight certifications, hackathon wins, and awards alongside your featured engineering work.",
  },
  {
    icon: ShieldCheck,
    title: "Firebase Auth & Security",
    description:
      "Backed by Firebase Authentication and strict Firestore security rules so only you can edit your portfolio.",
  },
];

export const LandingPage: React.FC = () => {
  const { user, isDemoMode, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  useDocumentMeta();

  const handleTryDemo = () => {
    enterDemoMode();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-bg text-ink-body">
      {/* Top Nav */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-bg/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent/35 bg-accent/12 font-mono text-xs font-bold text-accent">
              PS
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-semibold text-ink">
                Portfolio Studio
              </p>
              <p className="font-mono text-[10px] text-ink-muted">
                Creator Platform
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <a
              href="#themes"
              className="hidden rounded-lg px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:text-ink sm:inline-block"
            >
              Themes
            </a>
            <a
              href="#features"
              className="hidden rounded-lg px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:text-ink sm:inline-block"
            >
              Features
            </a>
            <Link
              to="/example"
              className="hidden rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-white/25 hover:text-ink md:inline-flex md:items-center md:gap-1.5"
            >
              <span>Live Example</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-bg transition hover:bg-accent-dim"
              >
                <span>Open Studio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-bg transition hover:bg-accent-dim"
              >
                <span>Get Started</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div
          className="bg-dot-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_65%_55%_at_50%_30%,#000_35%,transparent_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-[-10rem] left-1/2 h-[28rem] w-[48rem] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/8 px-3.5 py-1.5 font-mono text-xs text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {isFirebaseConfigured
                  ? "Multi-user Portfolio Maker · Cloud Synced"
                  : "Portfolio Maker · Ready for Firebase or Instant Demo"}
              </span>
            </div>

            <h1 className="font-display text-4xl leading-[1.08] font-bold tracking-tight text-ink sm:text-6xl">
              Build your portfolio.{" "}
              <span className="text-accent">Maintain it from one Studio.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Give every developer, designer, and student a crisp public
              portfolio at <code className="font-mono text-ink">/p/username</code>{" "}
              paired with the dark-mode Admin Studio dashboard for effortless
              updates.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              {user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-bg transition hover:bg-accent-dim"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/auth"
                    className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-bg transition hover:bg-accent-dim"
                  >
                    <span>Create Free Portfolio</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {isDemoMode && (
                    <button
                      type="button"
                      onClick={handleTryDemo}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-surface px-5 py-3 text-sm font-medium text-ink transition hover:border-accent/40 hover:bg-surface-elevated"
                    >
                      <span>Launch Demo Studio</span>
                    </button>
                  )}
                </>
              )}
              <Link
                to="/example"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-ink-muted transition hover:border-white/25 hover:text-ink"
              >
                <span>View Sample Site</span>
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Dashboard Mockup Frame */}
          <div className="mx-auto mt-14 max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between border-b border-white/8 bg-bg/80 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
              </div>
              <span className="rounded-md border border-white/8 bg-surface px-3 py-0.5 font-mono text-[11px] text-ink-muted">
                portfoliostudio.app/dashboard
              </span>
              <span className="font-mono text-[10px] text-accent">● Synced</span>
            </div>

            <div className="grid md:grid-cols-12">
              <aside className="hidden border-r border-white/8 bg-surface p-4 md:col-span-3 md:block">
                <div className="space-y-1.5 text-xs">
                  <div className="rounded-lg bg-accent/12 px-3 py-2 font-medium text-accent">
                    Overview
                  </div>
                  <div className="flex items-center justify-between rounded-lg px-3 py-2 text-ink-muted">
                    <span>Projects</span>
                    <span className="rounded-full bg-white/6 px-2 py-0.5 font-mono text-[10px]">
                      6
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg px-3 py-2 text-ink-muted">
                    <span>Credentials</span>
                    <span className="rounded-full bg-white/6 px-2 py-0.5 font-mono text-[10px]">
                      4
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg px-3 py-2 text-ink-muted">
                    <span>Skills & Tools</span>
                    <span className="rounded-full bg-white/6 px-2 py-0.5 font-mono text-[10px]">
                      18
                    </span>
                  </div>
                  <div className="rounded-lg px-3 py-2 text-ink-muted">
                    Theme & Design
                  </div>
                  <div className="rounded-lg px-3 py-2 text-ink-muted">
                    Settings & Sync
                  </div>
                </div>
              </aside>
              <div className="space-y-4 bg-bg/50 p-5 md:col-span-9">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: "Projects", val: "6", sub: "3 featured" },
                    { label: "Certificates", val: "3", sub: "Published" },
                    { label: "Achievements", val: "2", sub: "Awards" },
                    { label: "Skills", val: "18", sub: "4 groups" },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-xl border border-white/8 bg-surface p-3.5"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                        {s.label}
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold text-ink">
                        {s.val}
                      </p>
                      <p className="text-[11px] text-accent">{s.sub}</p>
                    </div>
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/8 bg-surface p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-ink">
                      <Code2 className="h-3.5 w-3.5 text-accent" />
                      <span>Instant Live Preview</span>
                    </div>
                    <p className="mt-1.5 text-xs text-ink-muted">
                      Draft changes locally, preview across all 3 themes, and
                      publish when you're ready.
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-surface p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-ink">
                      <Globe className="h-3.5 w-3.5 text-accent" />
                      <span>Shareable /p/username Link</span>
                    </div>
                    <p className="mt-1.5 text-xs text-ink-muted">
                      Claim a unique handle once and update projects anytime
                      without redeploying code.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Themes Showcase */}
      <section
        id="themes"
        className="border-t border-white/6 bg-surface/40 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              01 / Templates
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Twelve templates, six distinct layouts.
            </h2>
            <p className="mt-3 text-base text-ink-muted">
              From sticky split sidebars and bento grids to classic broadsheets
              and hacker terminals—switch layouts in one click and customize every detail.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {THEME_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="overflow-hidden rounded-2xl border border-white/8 bg-surface transition hover:border-accent/35"
              >
                <div
                  className="relative h-36 p-4"
                  style={{ backgroundColor: preset.previewBg }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono text-[9px] font-semibold uppercase tracking-wider"
                      style={{ color: preset.defaultAccent }}
                    >
                      {preset.category} · {preset.mode}
                    </span>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: preset.defaultAccent }}
                    />
                  </div>
                  <div
                    className="mt-3 rounded-lg border p-2.5"
                    style={{
                      backgroundColor: preset.previewSurface,
                      borderColor:
                        preset.mode === "light"
                          ? "rgba(15,23,42,0.12)"
                          : "rgba(255,255,255,0.12)",
                    }}
                  >
                    <p
                      className="font-display text-xs font-bold"
                      style={{ color: preset.previewInk }}
                    >
                      {preset.id === "mono-terminal" ? ">_ Jordan" : "Hi, I'm Jordan."}
                    </p>
                    <p
                      className="mt-1 text-[10px]"
                      style={{ color: preset.previewMuted }}
                    >
                      {preset.defaults.heroLayout} hero · {preset.defaults.cardStyle}
                    </p>
                    <div className="mt-2.5 flex gap-1.5">
                      <span
                        className="h-3.5 w-12 rounded"
                        style={{ backgroundColor: preset.defaultAccent }}
                      />
                      <span
                        className="h-3.5 w-10 rounded border"
                        style={{
                          borderColor:
                            preset.mode === "light"
                              ? "rgba(15,23,42,0.2)"
                              : "rgba(255,255,255,0.2)",
                        }}
                      />
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-display text-base font-semibold text-ink">
                    {preset.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                    {preset.description}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5">
                    {preset.accentSwatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-3.5 w-3.5 rounded-full border border-white/15"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="border-t border-white/6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              02 / Features
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Everything you need to ship & update fast.
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-white/8 bg-surface p-6 transition hover:border-accent/35"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {f.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/6 bg-surface/40 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-ink-muted sm:flex-row sm:px-6 lg:px-8">
          <p className="font-mono">
            Portfolio Studio — Build once, maintain anywhere.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/auth" className="hover:text-accent">
              Sign In
            </Link>
            <Link to="/example" className="hover:text-accent">
              Sample Portfolio
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
