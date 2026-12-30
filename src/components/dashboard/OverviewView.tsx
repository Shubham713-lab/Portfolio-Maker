import React from "react";
import { ArrowRight, ArrowUpRight, Copy, Plus, Upload } from "lucide-react";
import type {
  DashboardView,
  PortfolioDocument,
  PortfolioStats,
} from "../../types/portfolio";
import { THEME_PRESETS } from "../../lib/defaults";

interface OverviewViewProps {
  portfolio: PortfolioDocument;
  stats: PortfolioStats;
  unreadMessages: number;
  onNavigate: (view: DashboardView) => void;
  onQuickNewProject: () => void;
  onQuickNewCredential: (type: "certificate" | "achievement") => void;
  onTriggerImport: () => void;
  onCopyUrl: () => void;
  onPublish: () => void;
  saving: boolean;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  portfolio,
  stats,
  unreadMessages,
  onNavigate,
  onQuickNewProject,
  onQuickNewCredential,
  onTriggerImport,
  onCopyUrl,
  onPublish,
  saving,
}) => {
  const { content, theme, username, published } = portfolio;
  const firstName =
    (content.profile.name || "Creator").trim().split(/\s+/)[0] || "Creator";
  const featuredCount = content.projects.filter((p) => p.featured).length;
  const totalSkills = content.skills.reduce((sum, g) => sum + g.items.length, 0);
  const activePreset =
    THEME_PRESETS.find((t) => t.id === theme.id) ?? THEME_PRESETS[0];

  const metrics = [
    { label: "Views", value: stats.views },
    { label: "Project clicks", value: stats.projectClicks },
    { label: "Resume clicks", value: stats.resumeClicks },
    { label: "Projects", value: content.projects.length },
    { label: "Skills", value: totalSkills },
    {
      label: "Unread",
      value: unreadMessages,
      onClick: () => onNavigate("messages"),
      accent: unreadMessages > 0,
    },
  ];

  return (
    <section className="space-y-8">
      {/* Editorial Greeting & Live URL Bar */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#f1ece4]/10 pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            {published ? "Published · Live" : "Private · Draft only"}
          </p>
          <h2 className="mt-2 font-display text-4xl tracking-tight text-ink sm:text-5xl">
            Good to see you, <span className="italic text-accent">{firstName}.</span>
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            {featuredCount} featured project{featuredCount === 1 ? "" : "s"} ·{" "}
            {content.certificates.length} credential
            {content.certificates.length === 1 ? "" : "s"} ·{" "}
            {(content.experience ?? []).length} experience entr
            {(content.experience ?? []).length === 1 ? "y" : "ies"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-[#f1ece4]/12 bg-surface px-3.5 py-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                published ? "bg-accent" : "bg-ink-muted"
              }`}
            />
            <code className="font-mono text-xs text-ink">/p/{username}</code>
            <button
              type="button"
              onClick={onCopyUrl}
              aria-label="Copy public URL"
              className="rounded-full p-1 text-ink-muted transition hover:text-ink"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>
          <a
            href={`/p/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-[#f1ece4]/12 bg-surface px-3.5 py-2 text-xs font-medium text-ink transition hover:border-accent/50"
          >
            <span>Visit</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Quiet Single-Row Hairline Metrics Ledger */}
      <div className="grid grid-cols-2 gap-y-5 border-b border-[#f1ece4]/10 pb-8 sm:grid-cols-3 lg:grid-cols-6">
        {metrics.map((m) => (
          <div
            key={m.label}
            className={m.onClick ? "cursor-pointer group" : ""}
            onClick={m.onClick}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
              {m.label}
            </p>
            <p
              className={`mt-1.5 font-display text-3xl tracking-tight ${
                m.accent ? "text-accent" : "text-ink"
              } ${m.onClick ? "group-hover:text-accent transition" : ""}`}
            >
              {m.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions Strip */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onQuickNewProject}
          className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-medium text-[#13110f] transition hover:bg-accent-dim"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Project</span>
        </button>
        <button
          type="button"
          onClick={() => onQuickNewCredential("certificate")}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#f1ece4]/12 bg-surface px-4 py-2 text-xs font-medium text-ink transition hover:border-accent/50"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Credential</span>
        </button>
        <button
          type="button"
          onClick={onTriggerImport}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#f1ece4]/12 bg-surface px-4 py-2 text-xs font-medium text-ink-muted transition hover:text-ink"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Import JSON</span>
        </button>
        <button
          type="button"
          onClick={onPublish}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-4 py-2 text-xs font-medium text-accent transition hover:bg-accent/20 disabled:opacity-60"
        >
          <span>{saving ? "Publishing…" : "Publish changes"}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Two-Column Editorial Curation */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div>
            <div className="mb-3 flex items-baseline justify-between">
              <h3 className="font-display text-2xl tracking-tight text-ink">
                Recent work
              </h3>
              <button
                type="button"
                onClick={() => onNavigate("projects")}
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
              >
                <span>Manage all</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            {content.projects.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#f1ece4]/15 py-8 text-center text-xs text-ink-muted">
                No projects curated yet.
              </p>
            ) : (
              <div className="divide-y divide-[#f1ece4]/10 border-t border-b border-[#f1ece4]/10">
                {content.projects.slice(0, 5).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-display text-xl text-ink">
                          {p.title}
                        </p>
                        {p.featured && (
                          <span className="shrink-0 font-mono text-[9px] uppercase tracking-wider text-accent">
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-ink-muted">
                        {p.tagline || p.description}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                      {p.year || "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          {/* Active Edition Specimen */}
          <div className="overflow-hidden rounded-2xl border border-[#f1ece4]/12 bg-surface">
            <div
              className="flex h-32 flex-col justify-between p-5"
              style={{ backgroundColor: activePreset.previewBg }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="font-mono text-[10px] uppercase tracking-wider"
                  style={{ color: theme.accentColor }}
                >
                  {theme.heroLayout ?? activePreset.defaults.heroLayout} layout
                </span>
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/15"
                  style={{ backgroundColor: theme.accentColor }}
                />
              </div>
              <p
                className="font-display text-3xl leading-none"
                style={{ color: activePreset.previewInk }}
              >
                {activePreset.name}
              </p>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <span className="font-mono text-[11px] text-ink-muted">
                Accent {theme.accentColor}
              </span>
              <button
                type="button"
                onClick={() => onNavigate("theme")}
                className="text-xs font-medium text-accent hover:underline"
              >
                Switch edition →
              </button>
            </div>
          </div>

          {/* Profile Card */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#f1ece4]/10 bg-surface p-4">
            <div className="flex min-w-0 items-center gap-3">
              {content.avatarUrl ? (
                <img
                  src={content.avatarUrl}
                  alt={content.profile.name}
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/35 bg-accent/12 font-display text-lg italic text-accent">
                  {content.profile.shortMark || "P"}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-display text-xl text-ink">
                  {content.profile.name}
                </p>
                <p className="truncate text-xs text-ink-muted">
                  {content.profile.role || "No role set"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("profile")}
              className="shrink-0 text-xs text-accent hover:underline"
            >
              Edit
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
