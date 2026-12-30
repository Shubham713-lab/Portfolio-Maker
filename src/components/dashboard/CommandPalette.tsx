import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  Briefcase,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  LayoutGrid,
  Layers,
  Mail,
  Palette,
  Plus,
  Search,
  Settings,
  User,
  Globe,
} from "lucide-react";
import type { DashboardView } from "../../types/portfolio";

interface CommandItem {
  id: string;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
  hint?: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (view: DashboardView) => void;
  onNewProject: () => void;
  onNewCredential: () => void;
  onToggleSplitPreview: () => void;
  onPublish: () => void;
  onExportJson: () => void;
  onCopyUrl: () => void;
  publicUrl: string;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onNavigate,
  onNewProject,
  onNewCredential,
  onToggleSplitPreview,
  onPublish,
  onExportJson,
  onCopyUrl,
  publicUrl,
}) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: "new-proj",
        label: "New Project",
        group: "Actions",
        icon: Plus,
        action: onNewProject,
      },
      {
        id: "new-cert",
        label: "Add Certificate",
        group: "Actions",
        icon: Award,
        action: onNewCredential,
      },
      {
        id: "publish",
        label: "Publish Live",
        group: "Actions",
        icon: Globe,
        action: onPublish,
      },
      {
        id: "toggle-preview",
        label: "Toggle Split Live Canvas",
        group: "Actions",
        icon: Eye,
        action: onToggleSplitPreview,
      },
      {
        id: "copy-url",
        label: "Copy Public Link",
        group: "Actions",
        icon: Copy,
        action: onCopyUrl,
      },
      {
        id: "export",
        label: "Export JSON Backup",
        group: "Actions",
        icon: Download,
        action: onExportJson,
      },
      {
        id: "open-live",
        label: "Open Public Site",
        group: "Actions",
        icon: ExternalLink,
        action: () => window.open(publicUrl, "_blank", "noopener,noreferrer"),
      },
      { id: "v-overview", label: "Go to Overview", group: "Navigate", icon: LayoutGrid, action: () => onNavigate("overview") },
      { id: "v-projects", label: "Go to Projects", group: "Navigate", icon: Layers, action: () => onNavigate("projects") },
      { id: "v-exp", label: "Go to Experience", group: "Navigate", icon: Briefcase, action: () => onNavigate("experience") },
      { id: "v-cred", label: "Go to Credentials", group: "Navigate", icon: Award, action: () => onNavigate("certificates") },
      { id: "v-skills", label: "Go to Skills & Tools", group: "Navigate", icon: Code2, action: () => onNavigate("skills") },
      { id: "v-messages", label: "Go to Messages Inbox", group: "Navigate", icon: Mail, action: () => onNavigate("messages") },
      { id: "v-profile", label: "Go to Profile & Bio", group: "Navigate", icon: User, action: () => onNavigate("profile") },
      { id: "v-theme", label: "Go to Editions & Design", group: "Navigate", icon: Palette, action: () => onNavigate("theme") },
      { id: "v-settings", label: "Go to Settings", group: "Navigate", icon: Settings, action: () => onNavigate("settings") },
    ],
    [
      onNavigate,
      onNewProject,
      onNewCredential,
      onToggleSplitPreview,
      onPublish,
      onExportJson,
      onCopyUrl,
      publicUrl,
    ]
  );

  const q = query.trim().toLowerCase();
  const filtered = q
    ? items.filter(
        (i) =>
          i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
      )
    : items;

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#f1ece4]/15 bg-surface shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#f1ece4]/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-ink-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && filtered[0]) {
                filtered[0].action();
                onClose();
              }
            }}
            placeholder="Jump to section or run an action…"
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none"
          />
          <kbd className="rounded border border-[#f1ece4]/15 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-ink-muted">
              No matching commands.
            </p>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-ink-body transition hover:bg-[#f1ece4]/[0.07] hover:text-ink"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-accent" />
                    <span className="font-medium">{item.label}</span>
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
