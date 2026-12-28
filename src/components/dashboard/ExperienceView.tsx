import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { ExperienceData } from "../../types/portfolio";
import { makeId } from "../../lib/defaults";
import { ConfirmModal } from "../ConfirmModal";

interface ExperienceViewProps {
  experience: ExperienceData[];
  onChange: (next: ExperienceData[]) => void;
}

const emptyExperience = (): ExperienceData => ({
  id: makeId("exp"),
  role: "",
  company: "",
  period: "",
  location: "",
  description: "",
  current: false,
});

export const ExperienceView: React.FC<ExperienceViewProps> = ({
  experience,
  onChange,
}) => {
  const [editing, setEditing] = useState<ExperienceData | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceData | null>(null);

  const openNew = () => {
    setEditing(emptyExperience());
    setIsNew(true);
  };

  const openEdit = (item: ExperienceData) => {
    setEditing({ ...item });
    setIsNew(false);
  };

  const saveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.role.trim() || !editing.company.trim()) return;
    const cleaned: ExperienceData = {
      ...editing,
      role: editing.role.trim(),
      company: editing.company.trim(),
      period: editing.period.trim(),
      location: (editing.location ?? "").trim(),
      description: (editing.description ?? "").trim(),
      current: Boolean(editing.current),
    };

    if (isNew) {
      onChange([cleaned, ...experience]);
    } else {
      onChange(experience.map((item) => (item.id === cleaned.id ? cleaned : item)));
    }
    setEditing(null);
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= experience.length) return;
    const copy = [...experience];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    onChange(experience.filter((item) => item.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-surface p-4">
        <p className="text-xs text-ink-muted">
          Add internships, jobs, freelance work, or open-source roles.
        </p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg hover:bg-accent-dim"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Experience</span>
        </button>
      </div>

      {experience.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-surface/50 px-6 py-12 text-center">
          <p className="text-sm font-medium text-ink">No experience entries yet</p>
          <p className="mt-1 text-xs text-ink-muted">
            Leave empty to hide the Experience section on your public portfolio.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {experience.map((item, idx) => (
            <article
              key={item.id}
              className="flex flex-col gap-3 rounded-2xl border border-white/8 bg-surface p-5 transition hover:border-accent/35 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                  <Briefcase className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-sm font-semibold text-ink">
                      {item.role}
                    </h3>
                    {item.current && (
                      <span className="rounded-full border border-accent/35 bg-accent/10 px-2 py-0.5 font-mono text-[9px] text-accent">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-ink-body">
                    {item.company}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-[11px] text-ink-muted">
                    {item.period && <span>{item.period}</span>}
                    {item.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {item.location}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="rounded-lg border border-white/10 p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === experience.length - 1}
                  aria-label="Move down"
                  className="rounded-lg border border-white/10 p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs font-medium text-ink hover:border-accent/40 hover:text-accent"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label="Delete experience"
                  className="rounded-lg border border-white/10 p-1.5 text-ink-muted hover:border-rose-400/40 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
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
                {isNew ? "Add Experience" : "Edit Experience"}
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-ink">
                    Role / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.role}
                    onChange={(e) =>
                      setEditing({ ...editing, role: e.target.value })
                    }
                    placeholder="Frontend Intern"
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-ink">
                    Company / Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.company}
                    onChange={(e) =>
                      setEditing({ ...editing, company: e.target.value })
                    }
                    placeholder="Acme Labs"
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-ink">
                    Period
                  </label>
                  <input
                    type="text"
                    value={editing.period}
                    onChange={(e) =>
                      setEditing({ ...editing, period: e.target.value })
                    }
                    placeholder="May 2025 – Present"
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-ink">
                    Location
                  </label>
                  <input
                    type="text"
                    value={editing.location ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, location: e.target.value })
                    }
                    placeholder="Remote / Bengaluru"
                    className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-ink">
                  Highlights / Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-bg px-3 py-2 text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-ink">
                <input
                  type="checkbox"
                  checked={Boolean(editing.current)}
                  onChange={(e) =>
                    setEditing({ ...editing, current: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-[#00f59b]"
                />
                <span>I currently work in this role</span>
              </label>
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
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete experience entry?"
        description={`"${deleteTarget?.role ?? ""} at ${deleteTarget?.company ?? ""}" will be removed from your draft.`}
        confirmLabel="Delete Entry"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
};
