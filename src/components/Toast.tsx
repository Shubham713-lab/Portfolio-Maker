import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export interface ToastMessage {
  id: string;
  kind: "success" | "error" | "info";
  text: string;
}

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed right-4 bottom-4 z-[90] flex w-full max-w-sm flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs font-medium shadow-xl backdrop-blur-md transition ${
            toast.kind === "success"
              ? "border-accent/35 bg-surface/95 text-ink"
              : toast.kind === "error"
                ? "border-rose-400/40 bg-surface/95 text-rose-200"
                : "border-white/15 bg-surface/95 text-ink"
          }`}
        >
          {toast.kind === "success" && (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          )}
          {toast.kind === "error" && (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          )}
          {toast.kind === "info" && (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
          )}
          <span className="flex-1 leading-relaxed">{toast.text}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-ink-muted hover:bg-white/10 hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
