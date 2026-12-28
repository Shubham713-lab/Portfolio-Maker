import React, { useState } from "react";
import {
  CheckCheck,
  Loader2,
  Mail,
  MailOpen,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { ContactMessage } from "../../types/portfolio";
import { ConfirmModal } from "../ConfirmModal";

interface MessagesViewProps {
  messages: ContactMessage[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onToggleRead: (id: string, read: boolean) => void;
  onDelete: (id: string) => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  messages,
  loading,
  error,
  onRefresh,
  onToggleRead,
  onDelete,
}) => {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const visible =
    filter === "unread" ? messages.filter((m) => !m.read) : messages;
  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-surface p-4">
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-white/8 bg-bg p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-lg px-3 py-1 transition ${
                filter === "all"
                  ? "bg-surface-elevated font-medium text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              All ({messages.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={`rounded-lg px-3 py-1 transition ${
                filter === "unread"
                  ? "bg-surface-elevated font-medium text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-surface-elevated px-3.5 py-2 text-xs font-medium text-ink hover:border-accent/40 hover:text-accent disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-400/8 p-4 text-xs leading-relaxed text-amber-200">
          <p className="font-semibold">Could not load inbox messages</p>
          <p className="mt-1 text-amber-200/85">
            {error} — if you haven't deployed the updated{" "}
            <code className="font-mono">firestore.rules</code> yet, paste them
            into Firebase Console → Firestore → Rules (or run{" "}
            <code className="font-mono">firebase deploy --only firestore:rules</code>
            ).
          </p>
        </div>
      )}

      {!loading && visible.length === 0 && !error ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-surface/50 px-6 py-12 text-center">
          <Mail className="mx-auto h-7 w-7 text-ink-muted/60" />
          <p className="mt-3 text-sm font-medium text-ink">
            {filter === "unread" ? "All caught up!" : "No messages yet"}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Messages sent through your public portfolio contact form will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-2xl border p-5 transition ${
                msg.read
                  ? "border-white/8 bg-surface"
                  : "border-accent/35 bg-accent/[0.03]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      msg.read
                        ? "border-white/10 bg-surface-elevated text-ink-muted"
                        : "border-accent/35 bg-accent/12 text-accent"
                    }`}
                  >
                    {msg.read ? (
                      <MailOpen className="h-4 w-4" />
                    ) : (
                      <Mail className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-sm font-semibold text-ink">
                        {msg.name}
                      </h3>
                      {!msg.read && (
                        <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[9px] font-semibold text-bg">
                          New
                        </span>
                      )}
                    </div>
                    <a
                      href={`mailto:${msg.email}`}
                      className="text-xs text-accent hover:underline"
                    >
                      {msg.email}
                    </a>
                    {msg.subject && (
                      <p className="mt-1 text-xs font-medium text-ink">
                        Subject: {msg.subject}
                      </p>
                    )}
                  </div>
                </div>
                <span className="font-mono text-[11px] text-ink-muted">
                  {formatDate(msg.createdAt)}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-wrap rounded-xl border border-white/6 bg-bg/60 p-3.5 text-xs leading-relaxed text-ink-body">
                {msg.message}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent(
                    msg.subject ? `Re: ${msg.subject}` : "Re: Portfolio Inquiry"
                  )}`}
                  className="rounded-lg border border-white/12 px-3 py-1.5 text-xs font-medium text-ink hover:border-accent/40 hover:text-accent"
                >
                  Reply via Email
                </a>
                <button
                  type="button"
                  onClick={() => onToggleRead(msg.id, !msg.read)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span>{msg.read ? "Mark Unread" : "Mark Read"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(msg)}
                  aria-label="Delete message"
                  className="rounded-lg border border-white/10 p-1.5 text-ink-muted hover:border-rose-400/40 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete message?"
        description={`This will permanently delete the message from "${deleteTarget?.name ?? ""}".`}
        confirmLabel="Delete Message"
        onConfirm={() => {
          if (deleteTarget) onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
};
