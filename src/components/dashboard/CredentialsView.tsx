import React, { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Award,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import type { CertificateData, CredentialType } from "../../types/portfolio";
import { makeId } from "../../lib/defaults";
import { isValidUrlOrEmpty, normalizeUrlInput } from "../../lib/validation";
import { ConfirmModal } from "../ConfirmModal";

interface CredentialsViewProps {
  certificates: CertificateData[];
  onChange: (next: CertificateData[]) => void;
  autoOpenType?: CredentialType | null;
  onAutoOpenHandled?: () => void;
}

const emptyCred = (type: CredentialType): CertificateData => ({
  id: makeId(type === "achievement" ? "ach" : "cert"),
  title: "",
  issuer: "",
  type,
  year: String(new Date().getFullYear()),
  description: "",
  credentialUrl: "",
});

export const CredentialsView: React.FC<CredentialsViewProps> = ({
  certificates,
  onChange,
  autoOpenType,
  onAutoOpenHandled,
}) => {
  const [filter, setFilter] = useState<"all" | CredentialType>("all");
  const [editing, setEditing] = useState<CertificateData | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CertificateData | null>(null);

  useEffect(() => {
    if (autoOpenType) {
      setEditing(emptyCred(autoOpenType));
      setIsNew(true);
      onAutoOpenHandled?.();
    }
  }, [autoOpenType, onAutoOpenHandled]);

  const openNew = (type: CredentialType) => {
    setEditing(emptyCred(type));
    setFormError(null);
    setIsNew(true);
  };

  const openEdit = (item: CertificateData) => {
    setEditing({ ...item });
    setFormError(null);
    setIsNew(false);
  };

  const saveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    const credentialUrl = normalizeUrlInput(editing.credentialUrl);
    if (!isValidUrlOrEmpty(credentialUrl)) {
      setFormError("Please enter a valid http(s) verification URL.");
      return;
    }

    const cleaned: CertificateData = {
      ...editing,
      title: editing.title.trim(),
      issuer: editing.issuer.trim(),
      year: editing.year?.trim(),
      description: editing.description?.trim(),
      credentialUrl,
    };

    if (isNew) {
      onChange([cleaned, ...certificates]);
    } else {
      onChange(certificates.map((c) => (c.id === cleaned.id ? cleaned : c)));
    }
    setEditing(null);
    setFormError(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    onChange(certificates.filter((c) => c.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= certificates.length) return;
    const copy = [...certificates];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  };

  const filtered = certificates.filter((c) =>
    filter === "all" ? true : c.type === filter
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-surface p-4">
        <div className="flex rounded-xl border border-white/8 bg-bg p-0.5 text-xs">
          {(["all", "certificate", "achievement"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-lg px-3 py-1 capitalize transition ${
                filter === key
                  ? "bg-surface-elevated font-medium text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {key === "all" ? "All" : `${key}s`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openNew("certificate")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-bg hover:bg-accent-dim"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Certificate</span>
          </button>
          <button
            type="button"
            onClick={() => openNew("achievement")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-surface-elevated px-3.5 py-2 text-xs font-medium text-ink hover:border-accent/40 hover:text-accent"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Achievement</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-surface/50 px-6 py-12 text-center">
          <p className="text-sm font-medium text-ink">No credentials yet</p>
          <p className="mt-1 text-xs text-ink-muted">
            Showcase certifications, hackathon wins, and awards.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((c) => {
            const realIndex = certificates.findIndex((item) => item.id === c.id);
            return (
            <article
              key={c.id}
              className="flex flex-col rounded-2xl border border-white/8 bg-surface p-5 transition hover:border-accent/35"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                    {c.type === "achievement" ? (
                      <Trophy className="h-4 w-4" />
                    ) : (
                      <Award className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
                      {c.type}
                    </span>
                    <h3 className="font-display text-sm font-semibold text-ink">
                      {c.title}
                    </h3>
                  </div>
                </div>
                {c.year && (
                  <span className="shrink-0 rounded-full bg-white/6 px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                    {c.year}
                  </span>
                )}
              </div>

              <p className="mt-3 text-xs font-medium text-ink-body">
                {c.issuer || "Issuer not specified"}
              </p>
              {c.description && (
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  {c.description}
                </p>
              )}

              <div className="mt-auto flex items-center justify-between pt-4">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(realIndex, -1)}
                    disabled={realIndex === 0}
                    aria-label="Move up"
                    className="rounded-lg border border-white/10 p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(realIndex, 1)}
                    disabled={realIndex === certificates.length - 1}
                    aria-label="Move down"
                    className="rounded-lg border border-white/10 p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  {c.credentialUrl && (
                    <a
                      href={c.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      <span>Verify</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs font-medium text-ink hover:border-accent/40 hover:text-accent"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(c)}
                    aria-label="Delete credential"
                    className="rounded-lg border border-white/10 p-1.5 text-ink-muted hover:border-rose-400/40 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      )}

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={saveModal}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/12 bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
              <h3 className="font-display text-base font-semibold text-ink">
                {isNew ? "Add Credential" : "Edit Credential"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-ink-muted hover:bg-white/5 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              {formError && (
                <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-rose-200">
                  {formError}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-ink">Type</label>
                  <select
                    value={editing.type}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        type:
                          e.target.value === "achievement"
                            ? "achievement"
                            : "certificate",
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="certificate">Certificate</option>
                    <option value="achievement">Achievement</option>
                  </select>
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
                  Issuer / Event
                </label>
                <input
                  type="text"
                  value={editing.issuer}
                  onChange={(e) =>
                    setEditing({ ...editing, issuer: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-ink">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-ink">
                  Credential URL (optional)
                </label>
                <input
                  type="text"
                  value={editing.credentialUrl ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, credentialUrl: e.target.value })
                  }
                  placeholder="coursera.org/verify/..."
                  className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-white/8 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-white/12 px-4 py-2 text-xs font-medium text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg hover:bg-accent-dim"
              >
                Save Credential
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete credential?"
        description={`"${deleteTarget?.title ?? ""}" will be removed from your draft.`}
        confirmLabel="Delete Credential"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
};
