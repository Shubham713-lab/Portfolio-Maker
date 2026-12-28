import React, { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Loader2,
  LogOut,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import type { PortfolioDocument } from "../../types/portfolio";
import { isUsernameAvailable } from "../../lib/portfolioService";
import { slugifyUsername } from "../../lib/defaults";
import { ConfirmModal } from "../ConfirmModal";

interface SettingsViewProps {
  portfolio: PortfolioDocument;
  isDemoMode: boolean;
  onUsernameChange: (username: string) => void;
  onPublishedChange: (published: boolean) => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
  onResetDraft: () => void;
  onClearStarter: () => void;
  onDeleteAccount: () => Promise<void>;
  onSignOut: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  portfolio,
  isDemoMode,
  onUsernameChange,
  onPublishedChange,
  onExportJson,
  onTriggerImport,
  onResetDraft,
  onClearStarter,
  onDeleteAccount,
  onSignOut,
}) => {
  const [checking, setChecking] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const publicUrl = `${window.location.origin}/p/${portfolio.username}`;

  const handleCheckUsername = async (slug = portfolio.username) => {
    setChecking(true);
    try {
      const res = await isUsernameAvailable(slug, portfolio.ownerId);
      setStatusMsg({
        ok: res.available,
        text: res.available
          ? `"/p/${slug}" is available!`
          : res.error || "Username unavailable.",
      });
    } catch {
      setStatusMsg({
        ok: false,
        text: "Could not check availability right now.",
      });
    } finally {
      setChecking(false);
    }
  };

  // Live debounced availability check as the user types a username slug
  useEffect(() => {
    const slug = portfolio.username.trim().toLowerCase();
    if (!slug) {
      setStatusMsg(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setChecking(true);
      try {
        const res = await isUsernameAvailable(slug, portfolio.ownerId);
        if (!cancelled) {
          setStatusMsg({
            ok: res.available,
            text: res.available
              ? `"/p/${slug}" is available!`
              : res.error || "Username unavailable.",
          });
        }
      } catch {
        if (!cancelled) {
          setStatusMsg({
            ok: false,
            text: "Could not check availability right now.",
          });
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [portfolio.username, portfolio.ownerId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section className="space-y-6 text-xs">
      {/* Public URL & Visibility */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              Public Portfolio URL & Visibility
            </h2>
            <p className="mt-1 text-ink-muted">
              Claim your unique handle and decide whether your site is visible to everyone.
            </p>
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-bg px-3 py-2">
            <input
              type="checkbox"
              checked={portfolio.published}
              onChange={(e) => onPublishedChange(e.target.checked)}
              className="h-4 w-4 accent-[#00f59b]"
            />
            <span className="font-medium text-ink">
              {portfolio.published ? "Published (Public)" : "Unpublished (Private)"}
            </span>
          </label>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-8">
            <label className="mb-1 block font-medium text-ink">Username Slug</label>
            <div className="flex items-center overflow-hidden rounded-xl border border-white/10 bg-bg focus-within:border-accent">
              <span className="border-r border-white/8 px-3 py-2 font-mono text-ink-muted">
                /p/
              </span>
              <input
                type="text"
                value={portfolio.username}
                onChange={(e) => {
                  setStatusMsg(null);
                  onUsernameChange(slugifyUsername(e.target.value));
                }}
                placeholder="your-username"
                className="flex-1 bg-transparent px-3 py-2 font-mono text-ink focus:outline-none"
              />
            </div>
            {statusMsg && (
              <p
                className={`mt-1.5 text-[11px] ${
                  statusMsg.ok ? "text-accent" : "text-rose-300"
                }`}
              >
                {statusMsg.text}
              </p>
            )}
          </div>
          <div className="flex items-end sm:col-span-4">
            <button
              type="button"
              onClick={() => handleCheckUsername()}
              disabled={checking}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-surface-elevated px-4 py-2 font-medium text-ink hover:border-accent/40 hover:text-accent disabled:opacity-60"
            >
              {checking ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Globe className="h-3.5 w-3.5" />
              )}
              <span>Check Availability</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-bg/70 px-4 py-3">
          <code className="truncate font-mono text-ink">{publicUrl}</code>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-ink hover:border-accent/40 hover:text-accent"
            >
              {copied ? (
                <Check className="h-3 w-3 text-accent" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <a
              href={`/p/${portfolio.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 font-semibold text-bg hover:bg-accent-dim"
            >
              <span>Visit</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {/* JSON Backup */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <h2 className="font-display text-base font-semibold text-ink">
          JSON Backup & Migration
        </h2>
        <p className="mt-1 text-ink-muted">
          Export your full portfolio JSON anytime, or import a JSON file from your original Portfolio Admin Studio.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-surface-elevated px-4 py-2 font-medium text-ink hover:border-accent/40 hover:text-accent"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onTriggerImport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-surface-elevated px-4 py-2 font-medium text-ink hover:border-accent/40 hover:text-accent"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={onResetDraft}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-4 py-2 font-medium text-ink-muted hover:border-rose-400/40 hover:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Discard Local Changes</span>
          </button>
        </div>
      </div>

      {/* Account & Mode */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              Session & Storage
            </h2>
            <p className="mt-1 text-ink-muted">
              {isDemoMode
                ? "Running in local Demo Mode (saved in browser localStorage). Configure .env to enable Firebase cloud sync."
                : "Connected to Firebase Authentication & Cloud Firestore."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-surface-elevated px-4 py-2 font-medium text-ink-muted hover:border-amber-400/40 hover:text-amber-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Start Blank</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 px-4 py-2 font-medium text-ink hover:border-accent/40 hover:text-accent"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.04] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-rose-200">
              Danger Zone
            </h2>
            <p className="mt-1 text-ink-muted">
              Permanently delete your portfolio, release{" "}
              <code className="font-mono text-ink">/p/{portfolio.username}</code>
              , delete inbox messages, and remove your account.
            </p>
          </div>
          <button
            type="button"
            disabled={deleting}
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2 font-semibold text-rose-200 hover:bg-rose-500/25 disabled:opacity-60"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            <span>Delete Portfolio & Account</span>
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmClearOpen}
        title="Reset to a blank portfolio?"
        description="This clears all starter projects, credentials, skills, and experience from your draft so you can start fresh. You can still undo by discarding before publishing."
        confirmLabel="Clear Content"
        danger={false}
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClearStarter();
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Permanently delete portfolio & account?"
        description="This action cannot be undone. Your published URL, portfolio data, and inbox messages will be permanently removed."
        confirmLabel="Delete Forever"
        onConfirm={async () => {
          setConfirmDeleteOpen(false);
          setDeleting(true);
          try {
            await onDeleteAccount();
          } finally {
            setDeleting(false);
          }
        }}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </section>
  );
};
