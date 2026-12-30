import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  createDefaultPortfolio,
  DEMO_USER_ID,
  slugifyUsername,
  THEME_PRESETS,
} from "../lib/defaults";
import { isFirebaseConfigured } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import { PortfolioRenderer } from "../components/PortfolioRenderer";
import type { ThemePreset } from "../types/portfolio";

const CAPABILITIES = [
  {
    num: "01",
    title: "A studio built for editing, not wrestling config files",
    detail:
      "Manage projects, work history, credentials, skills, and bio in one calm workspace with an always-available split-screen live canvas.",
  },
  {
    num: "02",
    title: "Twelve distinct editions across six real layouts",
    detail:
      "Move fluidly between sticky split sidebars, bento grids, broadsheet newspapers, showcase splits, editorial light paper, and terminal dark.",
  },
  {
    num: "03",
    title: "One permanent link, published instantaneously",
    detail:
      "Claim your handle at /p/your-name. Every save updates immediately without triggering rebuilds, pipelines, or separate hosting bills.",
  },
  {
    num: "04",
    title: "Built-in inbox & quiet analytics",
    detail:
      "Receive visitor inquiries straight into your studio inbox and track total views, project clicks, and resume downloads privately.",
  },
  {
    num: "05",
    title: "Your words and data stay portable",
    detail:
      "Export your full portfolio as clean JSON anytime, import existing content, or upload avatars and thumbnails via HTTPS or Cloudinary.",
  },
];

const FEATURED_EDITIONS = [
  "sunset-copper",
  "nordic-slate",
  "broadsheet-press",
  "bento-studio",
  "tokyo-night",
  "mono-terminal",
];

export const LandingPage: React.FC = () => {
  const { user, isDemoMode, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  useDocumentMeta();

  const [selectedPresetId, setSelectedPresetId] = useState<string>("sunset-copper");
  const [desiredHandle, setDesiredHandle] = useState<string>("your-name");

  const activePreset: ThemePreset = useMemo(
    () =>
      THEME_PRESETS.find((t) => t.id === selectedPresetId) ?? THEME_PRESETS[0],
    [selectedPresetId]
  );

  const liveSample = useMemo(() => {
    const cleanHandle = slugifyUsername(desiredHandle) || "maya-lin";
    const doc = createDefaultPortfolio(
      DEMO_USER_ID,
      cleanHandle,
      "Maya Lin",
      "maya@portlys.studio"
    );
    doc.content.profile.shortMark = "ML";
    doc.content.profile.role = "Product Engineer & AI Builder";
    doc.content.profile.headline =
      "Designing quiet, durable software for curious teams.";
    doc.content.profile.status = "Available for collaborations";
    doc.theme = {
      id: activePreset.id,
      accentColor: activePreset.defaultAccent,
      ...activePreset.defaults,
    };
    return doc;
  }, [activePreset, desiredHandle]);

  const handleTryDemo = () => {
    enterDemoMode();
    navigate("/dashboard");
  };

  const featuredPresets = FEATURED_EDITIONS.map((id) =>
    THEME_PRESETS.find((t) => t.id === id)
  ).filter((t): t is ThemePreset => Boolean(t));

  return (
    <div className="min-h-screen bg-bg text-ink-body">
      {/* Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-[#f1ece4]/10 bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-baseline gap-1">
            <span className="font-display text-2xl italic tracking-tight text-ink">
              Portlys
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          </Link>

          <nav className="flex items-center gap-4 sm:gap-7">
            <a
              href="#playground"
              className="hidden text-xs font-medium text-ink-muted transition hover:text-ink sm:inline-block"
            >
              Playground
            </a>
            <a
              href="#editions"
              className="hidden text-xs font-medium text-ink-muted transition hover:text-ink sm:inline-block"
            >
              Editions
            </a>
            <a
              href="#capabilities"
              className="hidden text-xs font-medium text-ink-muted transition hover:text-ink md:inline-block"
            >
              Capabilities
            </a>
            <Link
              to="/example"
              className="hidden items-center gap-1 text-xs font-medium text-ink-muted transition hover:text-ink sm:inline-flex"
            >
              <span>Sample</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-bg transition hover:bg-accent hover:text-[#13110f]"
              >
                <span>Open Studio</span>
              </Link>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-bg transition hover:bg-accent hover:text-[#13110f]"
              >
                <span>Sign In</span>
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="mx-auto max-w-6xl px-5 pt-16 pb-14 sm:px-8 sm:pt-24 sm:pb-20">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
              {isFirebaseConfigured
                ? "Portfolio Publishing Studio"
                : "Portfolio Publishing Studio · Instant Local Demo"}
            </p>
            <h1 className="font-display text-5xl leading-[0.98] tracking-[-0.02em] text-ink sm:text-7xl lg:text-[5.5rem]">
              A quiet place to <span className="italic text-accent">publish</span>{" "}
              your work.
            </h1>
          </div>

          <div className="space-y-6 lg:col-span-4 lg:pb-2">
            <p className="text-sm leading-relaxed text-ink-muted sm:text-[15px]">
              Skip wrestling with static templates and deploy scripts. Curate
              projects, writing, and credentials in one warm studio—and keep a
              timeless portfolio live at a single link.
            </p>

            {/* Interactive Handle Preview + CTA */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center overflow-hidden rounded-full border border-[#f1ece4]/15 bg-surface px-4 py-1.5 focus-within:border-accent/60">
                <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                  /p/
                </span>
                <input
                  type="text"
                  value={desiredHandle}
                  onChange={(e) => setDesiredHandle(e.target.value)}
                  aria-label="Preview your portfolio handle"
                  className="min-w-0 flex-1 bg-transparent px-1 py-1.5 font-mono text-xs text-ink focus:outline-none"
                />
                <Link
                  to={user ? "/dashboard" : "/auth"}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-3.5 py-1.5 text-xs font-medium text-[#13110f] transition hover:bg-accent-dim"
                >
                  <span>Claim</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                <Link
                  to="/example"
                  className="inline-flex items-center gap-1 border-b border-[#f1ece4]/20 pb-0.5 transition hover:border-accent hover:text-ink"
                >
                  <span>Explore live sample</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
                {!user && isDemoMode && (
                  <button
                    type="button"
                    onClick={handleTryDemo}
                    className="border-b border-[#f1ece4]/20 pb-0.5 transition hover:border-accent hover:text-ink"
                  >
                    Try demo studio
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Playground */}
      <section
        id="playground"
        className="border-t border-[#f1ece4]/10 bg-surface/40 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">
                Try the layouts <span className="italic">live</span>
              </h2>
              <p className="mt-1.5 text-xs text-ink-muted">
                Real portfolios rendered below—switch editions to see structure,
                type, and mood transform instantaneously.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {featuredPresets.map((preset) => {
                const active = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`rounded-full border px-3 py-1.5 text-xs transition ${
                      active
                        ? "border-accent bg-accent/15 text-ink"
                        : "border-[#f1ece4]/12 bg-bg/60 text-ink-muted hover:border-[#f1ece4]/25 hover:text-ink"
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#f1ece4]/12 bg-bg shadow-[0_32px_80px_-24px_rgba(0,0,0,0.75)]">
            <div className="flex items-center justify-between border-b border-[#f1ece4]/10 bg-surface px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: activePreset.defaultAccent }}
                />
                <span className="font-mono text-[11px] text-ink-muted">
                  portlys.netlify.app/p/{slugifyUsername(desiredHandle) || "maya-lin"}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                {activePreset.defaults.heroLayout} · {activePreset.mode}
              </span>
            </div>

            <div className="max-h-[540px] overflow-y-auto">
              <PortfolioRenderer portfolio={liveSample} embedded />
            </div>
          </div>
        </div>
      </section>

      {/* Complete Editions Archive */}
      <section
        id="editions"
        className="border-t border-[#f1ece4]/10 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl tracking-tight text-ink sm:text-5xl">
              Twelve editions, <span className="italic">yours to tune.</span>
            </h2>
            <p className="max-w-sm text-xs leading-relaxed text-ink-muted">
              Click any swatch below to load it in the live playground above,
              then swap fonts, hero layouts, card borders, and accent colors in
              your studio.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {THEME_PRESETS.map((preset) => {
              const selected = preset.id === activePreset.id;
              return (
                <a
                  key={preset.id}
                  href="#playground"
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`group overflow-hidden rounded-xl border transition ${
                    selected
                      ? "border-accent ring-1 ring-accent/40"
                      : "border-[#f1ece4]/10 bg-surface hover:border-[#f1ece4]/25"
                  }`}
                >
                  <div
                    className="flex h-20 items-end justify-between p-3"
                    style={{ backgroundColor: preset.previewBg }}
                  >
                    <span
                      className="text-lg font-medium leading-none"
                      style={{
                        color: preset.previewInk,
                        fontFamily:
                          preset.defaults.fontPair === "mono"
                            ? '"JetBrains Mono", monospace'
                            : preset.defaults.fontPair === "serif-inter"
                              ? '"Playfair Display", Georgia, serif'
                              : '"Instrument Serif", Georgia, serif',
                      }}
                    >
                      Aa
                    </span>
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: preset.defaultAccent }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-surface px-3 py-2.5">
                    <span className="truncate text-xs font-medium text-ink">
                      {preset.name}
                    </span>
                    <span className="shrink-0 font-mono text-[9px] uppercase text-ink-muted">
                      {preset.defaults.heroLayout}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial Capabilities Index (replaces generic 6-card icon grid) */}
      <section
        id="capabilities"
        className="border-t border-[#f1ece4]/10 bg-surface/35 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-12 max-w-xl">
            <h2 className="font-display text-3xl tracking-tight text-ink sm:text-5xl">
              Everything a portfolio <span className="italic">actually needs.</span>
            </h2>
          </div>

          <div className="divide-y divide-[#f1ece4]/10 border-t border-b border-[#f1ece4]/10">
            {CAPABILITIES.map((item) => (
              <div
                key={item.num}
                className="grid gap-3 py-7 transition hover:bg-[#f1ece4]/[0.02] sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-3"
              >
                <span className="font-mono text-xs text-accent sm:col-span-1">
                  {item.num}
                </span>
                <h3 className="font-display text-2xl tracking-tight text-ink sm:col-span-5 sm:text-[1.7rem]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted sm:col-span-6">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing Invitation */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <h2 className="font-display text-4xl leading-tight tracking-tight text-ink sm:text-6xl">
            Ready to put your best work <span className="italic text-accent">in print?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm text-ink-muted">
            Create an account in seconds, pick an edition, and publish your
            personal link today.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to={user ? "/dashboard" : "/auth"}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-[#13110f] transition hover:bg-accent-dim"
            >
              <span>{user ? "Return to Studio" : "Start Your Portfolio"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/example"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#f1ece4]/15 px-5 py-3 text-sm font-medium text-ink transition hover:border-accent/50"
            >
              <span>View Sample</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#f1ece4]/10 py-9">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-ink-muted sm:flex-row sm:px-8">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-lg italic text-ink">Portlys</span>
            <span className="h-1 w-1 rounded-full bg-accent" />
            <span className="ml-2 font-mono text-[10px]">
              © {new Date().getFullYear()}
            </span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/example" className="transition hover:text-ink">
              Sample
            </Link>
            <Link to="/auth" className="transition hover:text-ink">
              Sign In
            </Link>
            <Link to="/dashboard" className="transition hover:text-ink">
              Studio
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
