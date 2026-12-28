import React from "react";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = true,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-desc"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/12 bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 p-5 pb-4">
          <div className="flex items-start gap-3">
            <span
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                danger
                  ? "border-rose-400/35 bg-rose-500/12 text-rose-300"
                  : "border-amber-400/35 bg-amber-400/12 text-amber-300"
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <h3
                id="confirm-modal-title"
                className="font-display text-base font-semibold text-ink"
              >
                {title}
              </h3>
              <p
                id="confirm-modal-desc"
                className="mt-1.5 text-xs leading-relaxed text-ink-muted"
              >
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-ink-muted hover:bg-white/5 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-white/8 px-5 py-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/12 px-4 py-2 text-xs font-medium text-ink-muted transition hover:text-ink"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              danger
                ? "bg-rose-500 text-white hover:bg-rose-400"
                : "bg-accent text-bg hover:bg-accent-dim"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
