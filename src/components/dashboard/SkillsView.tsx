import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import type { SkillGroupData } from "../../types/portfolio";
import { makeId } from "../../lib/defaults";
import { ConfirmModal } from "../ConfirmModal";

interface SkillsViewProps {
  skills: SkillGroupData[];
  onChange: (next: SkillGroupData[]) => void;
}

export const SkillsView: React.FC<SkillsViewProps> = ({ skills, onChange }) => {
  const [newSkillText, setNewSkillText] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<SkillGroupData | null>(null);

  const addGroup = () => {
    onChange([
      ...skills,
      {
        id: makeId("skill"),
        category: "New Category",
        summary: "Core technologies",
        items: [],
      },
    ]);
  };

  const updateGroup = (id: string, patch: Partial<SkillGroupData>) => {
    onChange(skills.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  };

  const confirmDeleteGroup = () => {
    if (!deleteTarget) return;
    onChange(skills.filter((g) => g.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const moveGroup = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= skills.length) return;
    const copy = [...skills];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  };

  const addItem = (groupId: string) => {
    const val = (newSkillText[groupId] ?? "").trim();
    if (!val) return;
    const group = skills.find((g) => g.id === groupId);
    if (!group) return;
    const tokens = val
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s && !group.items.includes(s));
    if (tokens.length > 0) {
      updateGroup(groupId, { items: [...group.items, ...tokens] });
    }
    setNewSkillText((prev) => ({ ...prev, [groupId]: "" }));
  };

  const removeItem = (groupId: string, item: string) => {
    const group = skills.find((g) => g.id === groupId);
    if (!group) return;
    updateGroup(groupId, { items: group.items.filter((i) => i !== item) });
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-surface p-4">
        <p className="text-xs text-ink-muted">
          Organize your stack into categories. Add comma-separated skills for fast editing.
        </p>
        <button
          type="button"
          onClick={addGroup}
          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg hover:bg-accent-dim"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {skills.map((group, idx) => (
          <div
            key={group.id}
            className="flex flex-col rounded-2xl border border-white/8 bg-surface p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <input
                  type="text"
                  value={group.category}
                  onChange={(e) =>
                    updateGroup(group.id, { category: e.target.value })
                  }
                  placeholder="Category name"
                  className="w-full rounded-lg border border-transparent bg-transparent px-1 py-0.5 font-display text-base font-semibold text-ink focus:border-white/15 focus:bg-bg focus:outline-none"
                />
                <input
                  type="text"
                  value={group.summary}
                  onChange={(e) =>
                    updateGroup(group.id, { summary: e.target.value })
                  }
                  placeholder="Short description"
                  className="w-full rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-xs text-ink-muted focus:border-white/15 focus:bg-bg focus:text-ink focus:outline-none"
                />
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveGroup(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move category up"
                  className="rounded-lg border border-white/10 p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveGroup(idx, 1)}
                  disabled={idx === skills.length - 1}
                  aria-label="Move category down"
                  className="rounded-lg border border-white/10 p-1.5 text-ink-muted hover:text-ink disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(group)}
                  aria-label="Delete skill category"
                  className="rounded-lg border border-white/10 p-1.5 text-ink-muted transition hover:border-rose-400/40 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-surface-elevated px-2.5 py-1 font-mono text-xs text-ink-body"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => removeItem(group.id, item)}
                    aria-label={`Remove ${item}`}
                    className="text-ink-muted hover:text-rose-300"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {group.items.length === 0 && (
                <span className="text-xs text-ink-muted/70">
                  No skills added yet.
                </span>
              )}
            </div>

            <div className="mt-auto flex gap-2 pt-4">
              <input
                type="text"
                value={newSkillText[group.id] ?? ""}
                onChange={(e) =>
                  setNewSkillText((prev) => ({
                    ...prev,
                    [group.id]: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem(group.id);
                  }
                }}
                placeholder="Add skill (e.g. React, Docker)"
                className="flex-1 rounded-xl border border-white/10 bg-bg px-3 py-1.5 text-xs text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addItem(group.id)}
                className="rounded-xl border border-accent/35 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent/20"
              >
                Add
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete skill category?"
        description={`"${deleteTarget?.category ?? ""}" and its ${deleteTarget?.items.length ?? 0} skill(s) will be removed from your draft.`}
        confirmLabel="Delete Category"
        onConfirm={confirmDeleteGroup}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
};
