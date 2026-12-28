import React, { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { ProjectData } from "../../types/portfolio";
import { makeId } from "../../lib/defaults";
import { normalizeUrlInput, isValidUrlOrEmpty } from "../../lib/validation";
import { ConfirmModal } from "../ConfirmModal";
import { ImageUploadField } from "./ImageUploadField";

interface ProjectsViewProps {
  projects: ProjectData[];
  onChange: (next: ProjectData[]) => void;
  autoOpenNew?: boolean;
  onAutoOpenHandled?: () => void;
}

const emptyProject = (): ProjectData => ({
  id: makeId("proj"),
  title: "",
  tagline: "",
  description: "",
  image: "",
  imageAlt: "",
  imageFit: "cover",
  imageBg: "#151d26",
  tags: [],
  liveUrl: "",
  repoUrl: "",
  featured: false,
  year: String(new Date().getFullYear()),
});

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  onChange,
  autoOpenNew,
  onAutoOpenHandled,
}) => {
  const [filter, setFilter] = useState<"all" | "featured" | "standard">("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<ProjectData | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [tagsInput, setTagsInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectData | null>(null);

  useEffect(() => {
    if (autoOpenNew) {
      const fresh = emptyProject();
      setEditing(fresh);
      setTagsInput("");
      setIsNew(true);
      onAutoOpenHandled?.();
    }
  }, [autoOpenNew, onAutoOpenHandled]);

  const openNew = () => {
    setEditing(emptyProject());
    setTagsInput("");
    setFormError(null);
    setIsNew(true);
  };

  const openEdit = (p: ProjectData) => {
    setEditing({ ...p, tags: [...p.tags] });
    setTagsInput(p.tags.join(", "));
    setFormError(null);
    setIsNew(false);
  };

  const closeModal = () => {
    setEditing(null);
    setFormError(null);
  };

  const saveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    const liveUrl = normalizeUrlInput(editing.liveUrl);
    const repoUrl = normalizeUrlInput(editing.repoUrl);
    const image = normalizeUrlInput(editing.image);

    if (!isValidUrlOrEmpty(liveUrl)) {
      setFormError("Please enter a valid Live URL (e.g. https://myapp.com).");
      return;
    }
    if (!isValidUrlOrEmpty(repoUrl)) {
      setFormError("Please enter a valid Repository URL.");
      return;
    }
    if (!isValidUrlOrEmpty(image)) {
      setFormError("Please enter a valid Preview Image URL.");
      return;
    }

    const cleaned: ProjectData = {
      ...editing,
      title: editing.title.trim(),
      tagline: editing.tagline.trim(),
      description: editing.description.trim(),
      image,
      imageAlt: editing.imageAlt.trim() || editing.title.trim(),
      tags: tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      liveUrl,
      repoUrl,
      year: editing.year?.trim(),
    };

    if (isNew) {
      onChange([cleaned, ...projects]);
    } else {
      onChange(projects.map((p) => (p.id === cleaned.id ? cleaned : p)));
    }
    setEditing(null);
    setFormError(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    onChange(projects.filter((p) => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  };

  const toggleFeatured = (id: string) => {
    onChange(
      projects.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p))
    );
  };

  const duplicate = (p: ProjectData) => {
    const copy: ProjectData = {
      ...p,
      id: makeId("proj"),
      title: `${p.title} (Copy)`,
      tags: [...p.tags],
      featured: false,
    };
    const idx = projects.findIndex((item) => item.id === p.id);
    const next = [...projects];
    next.splice(idx + 1, 0, copy);
    onChange(next);
  };

  const q = query.trim().toLowerCase();
  const filtered = projects.filter((p) => {
    if (filter === "featured" && !p.featured) return false;
    if (filter === "standard" && p.featured) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <section className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-surface p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects…"
              className="w-48 rounded-xl border border-white/10 bg-bg py-1.5 pr-3 pl-8 text-xs text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none sm:w-56"
            />
          </div>
          <div className="flex rounded-xl border border-white/8 bg-bg p-0.5 text-xs">
            {(["all", "featured", "standard"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg px-2.5 py-1 capitalize transition ${
                  filter === key
                    ? "bg-surface-elevated font-medium text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg transition hover:bg-accent-dim"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Project</span>
        </button>
      </div>

      {/* Project List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-surface/50 px-6 py-12 text-center">
          <p className="text-sm font-medium text-ink">No matching projects</p>
          <p className="mt-1 text-xs text-ink-muted">
            Add a new project or adjust your search filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((p) => {
            const realIndex = projects.findIndex((item) => item.id === p.id);
            return (
              <article
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-white/8 bg-surface transition hover:border-accent/35"
              >
                <div
                  className="relative flex h-32 items-center justify-center overflow-hidden border-b border-white/8"
                  style={{ backgroundColor: p.imageBg || "#151d26" }}
                >
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={p.imageAlt || p.title}
                      className={`h-full w-full ${
                        p.imageFit === "contain"
                          ? "object-contain p-2"
                          : "object-cover object-top"
                      }`}
                    />
                  ) : (
                    <span className="font-display text-2xl font-bold text-white/25">
                      {p.title.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    {p.year && (
                      <span className="rounded-full bg-bg/80 px-2 py-0.5 font-mono text-[10px] text-ink-muted backdrop-blur-sm">
                        {p.year}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleFeatured(p.id)}
                      title={p.featured ? "Unmark featured" : "Mark featured"}
                      className={`rounded-full border p-1 backdrop-blur-sm transition ${
                        p.featured
                          ? "border-accent/45 bg-accent/20 text-accent"
                          : "border-white/15 bg-bg/70 text-ink-muted hover:text-ink"
                      }`}
                    >
                      <Star
                        className="h-3 w-3"
                        fill={p.featured ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="truncate font-mono text-[10px] uppercase tracking-wider text-accent">
                    {p.tagline || "Project"}
                  </p>
                  <h3 className="mt-1 truncate font-display text-base font-semibold text-ink">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                    {p.description || "No description provided."}
                  </p>

                  {p.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.tags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="rounded border border-white/8 bg-surface-elevated px-2 py-0.5 font-mono text-[10px] text-ink-body"
                        >
                          {t}
                        </span>
                      ))}
                      {p.tags.length > 4 && (
                        <span className="rounded border border-white/8 bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                          +{p.tags.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => move(realIndex, -1)}
                        disabled={realIndex === 0}
                        aria-label="Move up"
                        className="rounded-lg border border-white/10 p-1.5 text-ink-muted transition hover:text-ink disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(realIndex, 1)}
                        disabled={realIndex === projects.length - 1}
                        aria-label="Move down"
                        className="rounded-lg border border-white/10 p-1.5 text-ink-muted transition hover:text-ink disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      {p.liveUrl && (
                        <a
                          href={p.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Open live link"
                          className="rounded-lg border border-white/10 p-1.5 text-ink-muted transition hover:border-accent/40 hover:text-accent"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => duplicate(p)}
                        title="Duplicate project"
                        aria-label="Duplicate project"
                        className="rounded-lg border border-white/10 p-1.5 text-ink-muted transition hover:border-accent/40 hover:text-accent"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs font-medium text-ink transition hover:border-accent/40 hover:text-accent"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="rounded-lg border border-white/10 p-1.5 text-ink-muted transition hover:border-rose-400/40 hover:text-rose-300"
                        aria-label="Delete project"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Editor */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={saveModal}
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
              <h3 className="font-display text-base font-semibold text-ink">
                {isNew ? "New Project" : "Edit Project"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-1 text-ink-muted hover:bg-white/5 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto p-5 text-xs">
              {formError && (
                <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-rose-200">
                  {formError}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-ink">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-ink">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={editing.tagline}
                    onChange={(e) =>
                      setEditing({ ...editing, tagline: e.target.value })
                    }
                    placeholder="AI Web App"
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-ink">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-ink">
                    Live URL
                  </label>
                  <input
                    type="text"
                    value={editing.liveUrl}
                    onChange={(e) =>
                      setEditing({ ...editing, liveUrl: e.target.value })
                    }
                    placeholder="myapp.com or https://..."
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-ink">
                    Repository URL
                  </label>
                  <input
                    type="text"
                    value={editing.repoUrl}
                    onChange={(e) =>
                      setEditing({ ...editing, repoUrl: e.target.value })
                    }
                    placeholder="github.com/user/repo"
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-ink">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="React, TypeScript, Tailwind CSS"
                  className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <ImageUploadField
                    label="Preview Image (optional)"
                    value={editing.image}
                    folder="portfolio-studio/projects"
                    onChange={(url) => setEditing({ ...editing, image: url })}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-ink">Year</label>
                  <input
                    type="text"
                    value={editing.year ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, year: e.target.value })
                    }
                    placeholder="2026"
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-medium text-ink">
                    Image Fit
                  </label>
                  <select
                    value={editing.imageFit ?? "cover"}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        imageFit: e.target.value === "contain" ? "contain" : "cover",
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="cover">Cover</option>
                    <option value="contain">Contain</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-ink">
                    Card Background
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-bg px-2.5 py-1.5">
                    <input
                      type="color"
                      value={editing.imageBg || "#151d26"}
                      onChange={(e) =>
                        setEditing({ ...editing, imageBg: e.target.value })
                      }
                      className="h-5 w-7 cursor-pointer rounded bg-transparent"
                    />
                    <span className="font-mono text-[11px] text-ink-muted">
                      {editing.imageBg || "#151d26"}
                    </span>
                  </div>
                </div>
                <div className="flex items-end pb-1.5">
                  <label className="flex cursor-pointer items-center gap-2 text-ink">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.featured)}
                      onChange={(e) =>
                        setEditing({ ...editing, featured: e.target.checked })
                      }
                      className="h-4 w-4 rounded accent-[#00f59b]"
                    />
                    <span>Featured project</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-white/8 px-5 py-3.5">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-white/12 px-4 py-2 text-xs font-medium text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg hover:bg-accent-dim"
              >
                Save Project
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete project?"
        description={`"${deleteTarget?.title ?? ""}" will be removed from your draft. Remember to publish to update your live site.`}
        confirmLabel="Delete Project"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
};
