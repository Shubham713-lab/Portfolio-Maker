import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  Eye,
  EyeOff,
  LayoutGrid,
  Layers,
  Loader2,
  Mail,
  Menu,
  Monitor,
  Palette,
  Search,
  Settings,
  Smartphone,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  clearLocalDraft,
  deleteContactMessage,
  deletePortfolioData,
  getOrCreatePortfolio,
  getPortfolioStats,
  listContactMessages,
  loadLocalDraft,
  markMessageRead,
  saveLocalDraft,
  savePortfolio,
} from "../lib/portfolioService";
import { normalizeImportedJson } from "../lib/validation";
import type {
  ContactMessage,
  CredentialType,
  DashboardView,
  PortfolioDocument,
  PortfolioStats,
} from "../types/portfolio";
import { OverviewView } from "../components/dashboard/OverviewView";
import { ProjectsView } from "../components/dashboard/ProjectsView";
import { ExperienceView } from "../components/dashboard/ExperienceView";
import { CredentialsView } from "../components/dashboard/CredentialsView";
import { SkillsView } from "../components/dashboard/SkillsView";
import { MessagesView } from "../components/dashboard/MessagesView";
import { ProfileView } from "../components/dashboard/ProfileView";
import { ThemeView } from "../components/dashboard/ThemeView";
import { SettingsView } from "../components/dashboard/SettingsView";
import { CommandPalette } from "../components/dashboard/CommandPalette";
import { PortfolioRenderer } from "../components/PortfolioRenderer";
import { ToastStack, type ToastMessage } from "../components/Toast";
import { ConfirmModal } from "../components/ConfirmModal";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import { createBlankContent, makeId } from "../lib/defaults";

const NAV_ITEMS: Array<{
  id: DashboardView;
  label: string;
  group: "curate" | "studio";
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
}> = [
  {
    id: "overview",
    label: "Overview",
    group: "curate",
    icon: LayoutGrid,
    title: "Overview",
    subtitle: "Your live portfolio at a glance",
  },
  {
    id: "projects",
    label: "Projects",
    group: "curate",
    icon: Layers,
    title: "Projects",
    subtitle: "Curate, feature, duplicate, and order your work",
  },
  {
    id: "experience",
    label: "Experience",
    group: "curate",
    icon: Briefcase,
    title: "Experience",
    subtitle: "Internships, roles, and journey entries",
  },
  {
    id: "certificates",
    label: "Credentials",
    group: "curate",
    icon: Award,
    title: "Credentials",
    subtitle: "Certificates, awards, and milestones",
  },
  {
    id: "skills",
    label: "Skills",
    group: "curate",
    icon: Code2,
    title: "Skills & Tools",
    subtitle: "Group and arrange your technical stack",
  },
  {
    id: "profile",
    label: "Profile",
    group: "curate",
    icon: User,
    title: "Profile & Bio",
    subtitle: "Photo, headline, story, education, and links",
  },
  {
    id: "messages",
    label: "Inbox",
    group: "studio",
    icon: Mail,
    title: "Inbox",
    subtitle: "Inquiries sent from your public portfolio",
  },
  {
    id: "theme",
    label: "Editions",
    group: "studio",
    icon: Palette,
    title: "Editions & Design",
    subtitle: "Twelve templates, six layouts, and custom type",
  },
  {
    id: "settings",
    label: "Settings",
    group: "studio",
    icon: Settings,
    title: "Settings",
    subtitle: "Public handle, visibility, backups, and account",
  },
];

function serializeComparable(doc: PortfolioDocument): string {
  return JSON.stringify({
    username: doc.username,
    published: doc.published,
    theme: doc.theme,
    content: {
      ...doc.content,
      experience: doc.content.experience ?? [],
    },
  });
}

export const DashboardPage: React.FC = () => {
  const {
    user,
    loading: authLoading,
    isDemoMode,
    resendVerification,
    deleteAuthAccount,
    signOut,
  } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [view, setView] = useState<DashboardView>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [splitPreviewOpen, setSplitPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);

  const [publishedDoc, setPublishedDoc] = useState<PortfolioDocument | null>(null);
  const [draftDoc, setDraftDoc] = useState<PortfolioDocument | null>(null);
  const [autoNewProject, setAutoNewProject] = useState(false);
  const [autoNewCredType, setAutoNewCredType] = useState<CredentialType | null>(null);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [stats, setStats] = useState<PortfolioStats>({
    views: 0,
    projectClicks: 0,
    resumeClicks: 0,
  });

  useDocumentMeta("Studio — Portlys");

  const pushToast = useCallback(
    (kind: ToastMessage["kind"], text: string) => {
      const id = makeId("toast");
      setToasts((prev) => [...prev, { id, kind, text }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Global Cmd/Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const fetchMessages = useCallback(async (uid: string) => {
    setMessagesLoading(true);
    setMessagesError(null);
    try {
      const list = await listContactMessages(uid);
      setMessages(list);
    } catch (err) {
      setMessagesError(
        err instanceof Error ? err.message : "Permission denied or unavailable."
      );
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoadingDoc(true);
    getOrCreatePortfolio(user.uid, user.displayName, user.email)
      .then((doc) => {
        if (!active) return;
        const normalizedDoc: PortfolioDocument = {
          ...doc,
          content: {
            ...doc.content,
            experience: doc.content.experience ?? [],
          },
        };
        setPublishedDoc(normalizedDoc);
        const savedDraft = loadLocalDraft(user.uid);
        if (savedDraft && savedDraft.content && savedDraft.theme) {
          const merged: PortfolioDocument = {
            ...normalizedDoc,
            username: savedDraft.username ?? normalizedDoc.username,
            published:
              typeof savedDraft.published === "boolean"
                ? savedDraft.published
                : normalizedDoc.published,
            theme: savedDraft.theme,
            content: {
              ...savedDraft.content,
              experience: savedDraft.content.experience ?? [],
            },
          };
          if (serializeComparable(merged) !== serializeComparable(normalizedDoc)) {
            setDraftDoc(merged);
            pushToast("info", "Restored your unsaved local draft.");
            return;
          }
          clearLocalDraft(user.uid);
        }
        setDraftDoc(normalizedDoc);
      })
      .catch((err) => {
        if (!active) return;
        pushToast(
          "error",
          err instanceof Error ? err.message : "Failed to load portfolio."
        );
      })
      .finally(() => {
        if (active) setLoadingDoc(false);
      });

    fetchMessages(user.uid);
    getPortfolioStats(user.uid)
      .then((s) => {
        if (active) setStats(s);
      })
      .catch(() => {
        // Non-critical
      });

    return () => {
      active = false;
    };
  }, [user, pushToast, fetchMessages]);

  const isDirty = useMemo(() => {
    if (!publishedDoc || !draftDoc) return false;
    return serializeComparable(draftDoc) !== serializeComparable(publishedDoc);
  }, [publishedDoc, draftDoc]);

  useEffect(() => {
    if (!user || !draftDoc || !publishedDoc) return;
    if (isDirty) {
      saveLocalDraft(user.uid, draftDoc);
    } else {
      clearLocalDraft(user.uid);
    }
  }, [user, draftDoc, publishedDoc, isDirty]);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  if (!authLoading && !user) {
    return <Navigate to="/auth" replace />;
  }

  if (authLoading || loadingDoc || !draftDoc || !publishedDoc) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-ink-muted">
        <div className="flex items-center gap-2.5 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          <span className="font-display text-lg italic text-ink">
            Opening studio…
          </span>
        </div>
      </div>
    );
  }

  const activeNav = NAV_ITEMS.find((n) => n.id === view) ?? NAV_ITEMS[0];
  const totalSkills = draftDoc.content.skills.reduce(
    (sum, g) => sum + g.items.length,
    0
  );
  const unreadMessages = messages.filter((m) => !m.read).length;
  const publicUrl = `${window.location.origin}/p/${draftDoc.username}`;

  const handlePublish = async () => {
    setSaving(true);
    try {
      const saved = await savePortfolio(draftDoc, publishedDoc.username);
      setPublishedDoc(saved);
      setDraftDoc(saved);
      pushToast(
        "success",
        isDemoMode
          ? `Saved locally · /p/${saved.username}`
          : `Published live · /p/${saved.username}`
      );
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Failed to publish portfolio."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => setConfirmDiscardOpen(true);

  const confirmDiscard = () => {
    setConfirmDiscardOpen(false);
    setDraftDoc(publishedDoc);
    if (user) clearLocalDraft(user.uid);
    pushToast("info", "Discarded unsaved local changes.");
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      pushToast("success", "Copied public portfolio link.");
    } catch {
      pushToast("error", "Could not copy link.");
    }
  };

  const handleClearStarter = () => {
    setDraftDoc((prev) =>
      prev
        ? {
            ...prev,
            content: createBlankContent(
              prev.content.profile.name || user?.displayName || "Your Name",
              prev.content.profile.email || user?.email || ""
            ),
          }
        : prev
    );
    pushToast("info", "Cleared to blank. Add your details and publish.");
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    try {
      await deletePortfolioData(user.uid, publishedDoc.username);
      await deleteAuthAccount();
      navigate("/");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete account.";
      pushToast(
        "error",
        msg.includes("requires-recent-login")
          ? "For security, sign out, sign back in, and try deleting again."
          : msg
      );
    }
  };

  const handleResendVerification = async () => {
    setVerifyingEmail(true);
    try {
      await resendVerification();
      pushToast("success", "Verification email sent! Check your inbox.");
    } catch {
      pushToast("error", "Could not send verification email right now.");
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleToggleMessageRead = async (id: string, read: boolean) => {
    if (!user) return;
    try {
      await markMessageRead(user.uid, id, read);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, read } : m))
      );
    } catch {
      pushToast("error", "Failed to update message status.");
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!user) return;
    try {
      await deleteContactMessage(user.uid, id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      pushToast("info", "Message deleted.");
    } catch {
      pushToast("error", "Failed to delete message.");
    }
  };

  const handleExportJson = () => {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      username: draftDoc.username,
      theme: draftDoc.theme,
      content: draftDoc.content,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${draftDoc.username || "portfolio"}-content.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast("success", "Exported portfolio JSON backup.");
  };

  const handleTriggerImport = () => fileInputRef.current?.click();

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const { content, theme } = normalizeImportedJson(parsed);
      setDraftDoc((prev) =>
        prev
          ? {
              ...prev,
              content,
              theme: theme ?? prev.theme,
            }
          : prev
      );
      pushToast("success", "Imported JSON into draft. Review and publish.");
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Could not import JSON file."
      );
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleNavSelect = (next: DashboardView) => {
    setView(next);
    setSidebarOpen(false);
  };

  const renderNavGroup = (group: "curate" | "studio", label: string) => (
    <div className="space-y-0.5">
      <p className="px-3 pb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted/70">
        {label}
      </p>
      {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
        const Icon = item.icon;
        const active = item.id === view;
        const count =
          item.id === "projects"
            ? draftDoc.content.projects.length
            : item.id === "experience"
              ? (draftDoc.content.experience ?? []).length
              : item.id === "certificates"
                ? draftDoc.content.certificates.length
                : item.id === "skills"
                  ? totalSkills
                  : item.id === "messages" && unreadMessages > 0
                    ? unreadMessages
                    : null;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavSelect(item.id)}
            className={`group flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] transition ${
              active
                ? "bg-[#f1ece4]/[0.07] font-medium text-ink"
                : "text-ink-muted hover:bg-[#f1ece4]/[0.04] hover:text-ink"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon
                className={`h-4 w-4 shrink-0 transition ${
                  active ? "text-accent" : "text-ink-muted group-hover:text-ink"
                }`}
              />
              <span>{item.label}</span>
            </span>
            {count !== null && (
              <span
                className={`font-mono text-[10px] ${
                  item.id === "messages" && unreadMessages > 0
                    ? "rounded-full bg-accent px-1.5 py-0.5 font-semibold text-[#13110f]"
                    : "text-ink-muted/80"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg text-ink-body">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleImportFile}
      />

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ================= WARM EDITORIAL SIDEBAR ================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-[#f1ece4]/10 bg-surface transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Studio navigation"
      >
        <div className="flex h-16 items-center justify-between border-b border-[#f1ece4]/10 px-5">
          <Link to="/" className="flex items-baseline gap-1">
            <span className="font-display text-2xl italic tracking-tight text-ink">
              Portlys
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-ink-muted hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Command Palette Trigger */}
        <div className="px-3 pt-4 pb-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="flex w-full items-center justify-between rounded-xl border border-[#f1ece4]/10 bg-bg/70 px-3 py-2 text-xs text-ink-muted transition hover:border-[#f1ece4]/20 hover:text-ink"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              <span>Quick jump…</span>
            </span>
            <kbd className="rounded border border-[#f1ece4]/12 px-1.5 py-0.5 font-mono text-[9px]">
              ⌘K
            </kbd>
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
          {renderNavGroup("curate", "Curate")}
          {renderNavGroup("studio", "Studio")}
        </nav>

        <div className="space-y-3 border-t border-[#f1ece4]/10 p-4">
          <div className="flex items-center gap-2 text-[11px] text-ink-muted">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isDirty ? "bg-amber-400" : "bg-accent"
              }`}
            />
            <span>
              {isDirty
                ? "Unsaved draft"
                : isDemoMode
                  ? "Local demo"
                  : "Synced to cloud"}
            </span>
          </div>
          <a
            href={isDirty ? "/preview" : `/p/${draftDoc.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl border border-[#f1ece4]/12 bg-bg/60 px-3 py-2 text-xs font-medium text-ink transition hover:border-accent/50"
          >
            <span>{isDirty ? "Open Draft" : "View Live Site"}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" />
          </a>
        </div>
      </aside>

      {/* ================= MAIN STUDIO AREA ================= */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Minimal Studio Header */}
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-[#f1ece4]/10 bg-bg/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#f1ece4]/12 text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-2xl tracking-tight text-ink sm:text-[1.7rem]">
                {activeNav.title}
              </h1>
            </div>
            {isDirty && (
              <span className="hidden shrink-0 rounded-full border border-accent/35 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] text-accent sm:inline-flex">
                Draft modified
              </span>
            )}
            {isDemoMode && (
              <span className="hidden shrink-0 rounded-full border border-[#f1ece4]/15 px-2.5 py-0.5 font-mono text-[10px] text-ink-muted md:inline-flex">
                Demo
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Split-Screen Live Canvas Toggle */}
            <button
              type="button"
              onClick={() => setSplitPreviewOpen((v) => !v)}
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition xl:inline-flex ${
                splitPreviewOpen
                  ? "border-accent/60 bg-accent/12 text-ink"
                  : "border-[#f1ece4]/12 text-ink-muted hover:border-[#f1ece4]/25 hover:text-ink"
              }`}
              title="Toggle side-by-side live preview"
            >
              {splitPreviewOpen ? (
                <EyeOff className="h-3.5 w-3.5 text-accent" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>Live Canvas</span>
            </button>

            {isDirty && (
              <button
                type="button"
                onClick={handleDiscard}
                className="rounded-full border border-[#f1ece4]/12 px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-rose-400/40 hover:text-rose-300"
              >
                Discard
              </button>
            )}

            <button
              type="button"
              onClick={handleExportJson}
              className="hidden rounded-full border border-[#f1ece4]/12 px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-[#f1ece4]/25 hover:text-ink sm:inline-flex"
            >
              Export
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-[#13110f] transition hover:bg-accent-dim disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{saving ? "Publishing…" : "Publish"}</span>
            </button>
          </div>
        </header>

        {user && !user.isDemo && !user.emailVerified && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-accent/25 bg-accent/[0.07] px-4 py-2 text-xs text-ink sm:px-6 lg:px-8">
            <span className="text-ink-body">
              Verify your email (<span className="text-ink">{user.email}</span>) to keep your account protected.
            </span>
            <button
              type="button"
              disabled={verifyingEmail}
              onClick={handleResendVerification}
              className="rounded-full border border-accent/40 px-3 py-1 text-[11px] font-medium text-accent hover:bg-accent/15 disabled:opacity-60"
            >
              {verifyingEmail ? "Sending…" : "Send Verification"}
            </button>
          </div>
        )}

        {/* Split-Screen Content + Live Canvas */}
        <div className="flex min-w-0 flex-1">
          <main
            className={`mx-auto w-full flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 ${
              splitPreviewOpen ? "max-w-3xl" : "max-w-5xl"
            }`}
          >
            {view === "overview" && (
              <OverviewView
                portfolio={draftDoc}
                stats={stats}
                unreadMessages={unreadMessages}
                onNavigate={handleNavSelect}
                onQuickNewProject={() => {
                  setAutoNewProject(true);
                  setView("projects");
                }}
                onQuickNewCredential={(type) => {
                  setAutoNewCredType(type);
                  setView("certificates");
                }}
                onTriggerImport={handleTriggerImport}
                onCopyUrl={handleCopyUrl}
                onPublish={handlePublish}
                saving={saving}
              />
            )}

            {view === "projects" && (
              <ProjectsView
                projects={draftDoc.content.projects}
                autoOpenNew={autoNewProject}
                onAutoOpenHandled={() => setAutoNewProject(false)}
                onChange={(projects) =>
                  setDraftDoc((prev) =>
                    prev
                      ? { ...prev, content: { ...prev.content, projects } }
                      : prev
                  )
                }
              />
            )}

            {view === "experience" && (
              <ExperienceView
                experience={draftDoc.content.experience ?? []}
                onChange={(experience) =>
                  setDraftDoc((prev) =>
                    prev
                      ? { ...prev, content: { ...prev.content, experience } }
                      : prev
                  )
                }
              />
            )}

            {view === "certificates" && (
              <CredentialsView
                certificates={draftDoc.content.certificates}
                autoOpenType={autoNewCredType}
                onAutoOpenHandled={() => setAutoNewCredType(null)}
                onChange={(certificates) =>
                  setDraftDoc((prev) =>
                    prev
                      ? { ...prev, content: { ...prev.content, certificates } }
                      : prev
                  )
                }
              />
            )}

            {view === "skills" && (
              <SkillsView
                skills={draftDoc.content.skills}
                onChange={(skills) =>
                  setDraftDoc((prev) =>
                    prev ? { ...prev, content: { ...prev.content, skills } } : prev
                  )
                }
              />
            )}

            {view === "messages" && (
              <MessagesView
                messages={messages}
                loading={messagesLoading}
                error={messagesError}
                onRefresh={() => user && fetchMessages(user.uid)}
                onToggleRead={handleToggleMessageRead}
                onDelete={handleDeleteMessage}
              />
            )}

            {view === "profile" && (
              <ProfileView
                profile={draftDoc.content.profile}
                avatarUrl={draftDoc.content.avatarUrl ?? ""}
                extraSocials={draftDoc.content.extraSocials ?? []}
                onChange={(profile) =>
                  setDraftDoc((prev) =>
                    prev ? { ...prev, content: { ...prev.content, profile } } : prev
                  )
                }
                onAvatarChange={(avatarUrl) =>
                  setDraftDoc((prev) =>
                    prev
                      ? { ...prev, content: { ...prev.content, avatarUrl } }
                      : prev
                  )
                }
                onExtraSocialsChange={(extraSocials) =>
                  setDraftDoc((prev) =>
                    prev
                      ? { ...prev, content: { ...prev.content, extraSocials } }
                      : prev
                  )
                }
              />
            )}

            {view === "theme" && (
              <ThemeView
                theme={draftDoc.theme}
                portfolio={draftDoc}
                onChange={(theme) =>
                  setDraftDoc((prev) => (prev ? { ...prev, theme } : prev))
                }
              />
            )}

            {view === "settings" && (
              <SettingsView
                portfolio={draftDoc}
                isDemoMode={isDemoMode}
                onUsernameChange={(username) =>
                  setDraftDoc((prev) => (prev ? { ...prev, username } : prev))
                }
                onPublishedChange={(published) =>
                  setDraftDoc((prev) => (prev ? { ...prev, published } : prev))
                }
                onExportJson={handleExportJson}
                onTriggerImport={handleTriggerImport}
                onResetDraft={handleDiscard}
                onClearStarter={handleClearStarter}
                onDeleteAccount={handleDeleteAccount}
                onSignOut={handleSignOut}
              />
            )}
          </main>

          {/* Always-on Live Canvas Side Pane (XL+) */}
          {splitPreviewOpen && (
            <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[460px] shrink-0 flex-col border-l border-[#f1ece4]/10 bg-surface xl:flex 2xl:w-[560px]">
              <div className="flex items-center justify-between border-b border-[#f1ece4]/10 px-4 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                  Live Canvas · /p/{draftDoc.username}
                </span>
                <div className="flex items-center gap-1 rounded-full border border-[#f1ece4]/10 bg-bg p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    aria-label="Desktop preview"
                    className={`rounded-full p-1 transition ${
                      previewDevice === "desktop"
                        ? "bg-surface-elevated text-ink"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    <Monitor className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    aria-label="Mobile preview"
                    className={`rounded-full p-1 transition ${
                      previewDevice === "mobile"
                        ? "bg-surface-elevated text-ink"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    <Smartphone className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="flex flex-1 justify-center overflow-y-auto bg-bg/70 p-3">
                <div
                  className={`h-fit overflow-hidden rounded-xl border border-[#f1ece4]/12 shadow-2xl transition-all duration-300 ${
                    previewDevice === "mobile" ? "w-[360px]" : "w-full"
                  }`}
                >
                  <PortfolioRenderer portfolio={draftDoc} embedded />
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={handleNavSelect}
        onNewProject={() => {
          setAutoNewProject(true);
          setView("projects");
        }}
        onNewCredential={() => {
          setAutoNewCredType("certificate");
          setView("certificates");
        }}
        onToggleSplitPreview={() => setSplitPreviewOpen((v) => !v)}
        onPublish={handlePublish}
        onExportJson={handleExportJson}
        onCopyUrl={handleCopyUrl}
        publicUrl={publicUrl}
      />

      <ConfirmModal
        open={confirmDiscardOpen}
        title="Discard unsaved changes?"
        description="This will revert all local draft edits back to your last published portfolio."
        confirmLabel="Discard Changes"
        onConfirm={confirmDiscard}
        onCancel={() => setConfirmDiscardOpen(false)}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
