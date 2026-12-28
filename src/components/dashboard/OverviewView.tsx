import React from "react";
import {
  ArrowRight,
  Award,
  ExternalLink,
  Eye,
  FileDown,
  Globe,
  Mail,
  MousePointerClick,
  Palette,
  Plus,
  Upload,
} from "lucide-react";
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
  onPublish,
  saving,
}) => {
  const { content, theme, username, published } = portfolio;
  const featuredCount = content.projects.filter((p) => p.featured).length;
  const certCount = content.certificates.filter((c) => c.type === "certificate").length;
  const achCount = content.certificates.filter((c) => c.type === "achievement").length;
  const totalSkills = content.skills.reduce((sum, g) => sum + g.items.length, 0);
  const activePreset = THEME_PRESETS.find((t) => t.id === theme.id) ?? THEME_PRESETS[0];

  return (
    <section className="space-y-6">
      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/8 bg-surface p-5">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            Projects
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-ink">
            {content.projects.length}
          </p>
          <p className="mt-1 text-xs text-accent">{featuredCount} featured</p>
        </div>

        <div className="rounded-2xl border border-white/8 bg-surface p-5">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            Certificates
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-ink">
            {certCount}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Published credentials</p>
        </div>

        <div className="rounded-2xl border border-white/8 bg-surface p-5">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            Achievements
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-ink">
            {achCount}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Hackathons & awards</p>
        </div>

        <div className="rounded-2xl border border-white/8 bg-surface p-5">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            Skills
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-ink">
            {totalSkills}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            across {content.skills.length} categories
          </p>
        </div>
      </div>

      {/* Analytics Strip */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-ink">
            Portfolio Analytics
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            All time
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center gap-3 rounded-xl border border-white/6 bg-bg/60 px-4 py-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
              <Eye className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-xl font-bold text-ink">
                {stats.views}
              </p>
              <p className="text-[11px] text-ink-muted">Total views</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/6 bg-bg/60 px-4 py-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-400/25 bg-sky-400/10 text-sky-300">
              <MousePointerClick className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-xl font-bold text-ink">
                {stats.projectClicks}
              </p>
              <p className="text-[11px] text-ink-muted">Project clicks</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/6 bg-bg/60 px-4 py-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-violet-400/25 bg-violet-400/10 text-violet-300">
              <FileDown className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-xl font-bold text-ink">
                {stats.resumeClicks}
              </p>
              <p className="text-[11px] text-ink-muted">Resume clicks</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("messages")}
            className="flex items-center gap-3 rounded-xl border border-white/6 bg-bg/60 px-4 py-3 text-left transition hover:border-accent/35"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/25 bg-amber-400/10 text-amber-300">
              <Mail className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-xl font-bold text-ink">
                {unreadMessages}
              </p>
              <p className="text-[11px] text-ink-muted">Unread messages</p>
            </div>
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <h2 className="font-display text-sm font-semibold text-ink">
          Quick Actions
        </h2>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onQuickNewProject}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg transition hover:bg-accent-dim"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Project</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickNewCredential("certificate")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-surface-elevated px-4 py-2 text-xs font-medium text-ink transition hover:border-accent/40 hover:text-accent"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Certificate</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickNewCredential("achievement")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-surface-elevated px-4 py-2 text-xs font-medium text-ink transition hover:border-accent/40 hover:text-accent"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Achievement</span>
          </button>
          <button
            type="button"
            onClick={onTriggerImport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-surface-elevated px-4 py-2 text-xs font-medium text-ink-muted transition hover:text-ink"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={onPublish}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-accent/35 bg-accent/10 px-4 py-2 text-xs font-medium text-accent transition hover:bg-accent/20 disabled:opacity-60"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{saving ? "Publishing…" : "Publish Live"}</span>
          </button>
        </div>
      </div>

      {/* Two Column Summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-white/8 bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Recent Projects
              </h2>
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
              <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-ink-muted">
                No projects yet. Click "+ New Project" to add your first one.
              </p>
            ) : (
              <div className="space-y-2.5">
                {content.projects.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/6 bg-bg/60 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-ink">
                          {p.title}
                        </p>
                        {p.featured && (
                          <span className="shrink-0 rounded-full border border-accent/35 bg-accent/10 px-2 py-0.5 font-mono text-[9px] text-accent">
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

          <div className="rounded-2xl border border-white/8 bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Recent Credentials
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("certificates")}
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
              >
                <span>Manage all</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            {content.certificates.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-ink-muted">
                No certificates or achievements added yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {content.certificates.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/6 bg-bg/60 px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Award className="h-4 w-4 shrink-0 text-accent" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {c.title}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {c.issuer} · {c.type}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                      {c.year || "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          {/* Public Site Card */}
          <div className="rounded-2xl border border-white/8 bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Public Portfolio
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                  published
                    ? "border-accent/35 bg-accent/10 text-accent"
                    : "border-white/15 bg-white/5 text-ink-muted"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    published ? "bg-accent" : "bg-ink-muted"
                  }`}
                />
                {published ? "Live" : "Private"}
              </span>
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              Your public URL path:
            </p>
            <div className="mt-2 flex items-center justify-between rounded-xl border border-white/10 bg-bg px-3.5 py-2.5">
              <code className="truncate font-mono text-xs text-ink">
                /p/{username}
              </code>
              <a
                href={`/p/${username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                <span>Open</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Active Theme Card */}
          <div className="rounded-2xl border border-white/8 bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Active Theme
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("theme")}
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
              >
                <Palette className="h-3 w-3" />
                <span>Customize</span>
              </button>
            </div>
            <div
              className="rounded-xl border border-white/10 p-4"
              style={{ backgroundColor: activePreset.previewBg }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="font-display text-sm font-semibold"
                  style={{ color: activePreset.previewInk }}
                >
                  {activePreset.name}
                </span>
                <span
                  className="h-4 w-4 rounded-full border border-white/20"
                  style={{ backgroundColor: theme.accentColor }}
                  title={theme.accentColor}
                />
              </div>
              <p
                className="mt-1 text-xs"
                style={{ color: activePreset.previewMuted }}
              >
                Accent: <code className="font-mono">{theme.accentColor}</code>
              </p>
            </div>
          </div>

          {/* Profile Snapshot */}
          <div className="rounded-2xl border border-white/8 bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Profile Snapshot
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("profile")}
                className="text-xs text-accent hover:underline"
              >
                Edit
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent/12 font-mono text-sm font-bold text-accent">
                {content.profile.shortMark || "PM"}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-ink">
                  {content.profile.name}
                </p>
                <p className="truncate text-xs text-ink-muted">
                  {content.profile.role || "No role set"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
