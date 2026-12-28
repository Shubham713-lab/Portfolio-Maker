import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  LayoutGrid,
  Layers,
  Loader2,
  Mail,
  Menu,
  Palette,
  Settings,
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
import { ToastStack, type ToastMessage } from "../components/Toast";
import { ConfirmModal } from "../components/ConfirmModal";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import { createBlankContent, makeId } from "../lib/defaults";

const NAV_ITEMS: Array<{
  id: DashboardView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
}> = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutGrid,
    title: "Overview",
    subtitle: "Portfolio status, quick actions, and recent updates",
  },
  {
    id: "projects",
    label: "Projects",
    icon: Layers,
    title: "Projects",
    subtitle: "Add, feature, duplicate, reorder, and edit your showcase work",
  },
  {
    id: "experience",
    label: "Experience",
    icon: Briefcase,
    title: "Experience",
    subtitle: "Highlight internships, jobs, freelance, and open-source roles",
  },
  {
    id: "certificates",
    label: "Credentials",
    icon: Award,
    title: "Credentials",
    subtitle: "Manage certificates, hackathon wins, and awards",
  },
  {
    id: "skills",
    label: "Skills & Tools",
    icon: Code2,
    title: "Skills & Tools",
    subtitle: "Group and reorder the technologies you use",
  },
  {
    id: "messages",
    label: "Messages",
    icon: Mail,
    title: "Messages",
    subtitle: "Visitor inquiries submitted via your public contact form",
  },
  {
    id: "profile",
    label: "Profile & Bio",
    icon: User,
    title: "Profile & Bio",
    subtitle: "Edit your hero headline, bio, education, and social links",
  },
  {
    id: "theme",
    label: "Theme & Design",
    icon: Palette,
    title: "Theme & Design",
    subtitle: "Choose a visual theme and customize your accent color",
  },
  {
    id: "settings",
    label: "Settings & Sync",
    icon: Settings,
    title: "Settings & Sync",
    subtitle: "Public URL handle, visibility, JSON backup, and account",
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
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);

  const [publishedDoc, setPublishedDoc] = useState<PortfolioDocument | null>(null);
  const [draftDoc, setDraftDoc] = useState<PortfolioDocument | null>(null);
  const [autoNewProject, setAutoNewProject] = useState(false);
  const [autoNewCredType, setAutoNewCredType] = useState<CredentialType | null>(null);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Messages inbox & analytics state
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [stats, setStats] = useState<PortfolioStats>({
    views: 0,
    projectClicks: 0,
    resumeClicks: 0,
  });

  useDocumentMeta("Admin Studio — Portfolio Studio");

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

  // Load user's portfolio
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
        // Ignore if stats rules aren't deployed yet
      });

    return () => {
      active = false;
    };
  }, [user, pushToast, fetchMessages]);

  const isDirty = useMemo(() => {
    if (!publishedDoc || !draftDoc) return false;
    return serializeComparable(draftDoc) !== serializeComparable(publishedDoc);
  }, [publishedDoc, draftDoc]);

  // Persist local draft whenever edited
  useEffect(() => {
    if (!user || !draftDoc || !publishedDoc) return;
    if (isDirty) {
      saveLocalDraft(user.uid, draftDoc);
    } else {
      clearLocalDraft(user.uid);
    }
  }, [user, draftDoc, publishedDoc, isDirty]);

  // Warn before closing tab with unsaved changes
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
          <span>Loading your Studio…</span>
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

  const handlePublish = async () => {
    setSaving(true);
    try {
      const saved = await savePortfolio(draftDoc, publishedDoc.username);
      setPublishedDoc(saved);
      setDraftDoc(saved);
      pushToast(
        "success",
        isDemoMode
          ? `Saved locally! View at /p/${saved.username}`
          : `Published live at /p/${saved.username}`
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

  const handleDiscard = () => {
    setConfirmDiscardOpen(true);
  };

  const confirmDiscard = () => {
    setConfirmDiscardOpen(false);
    setDraftDoc(publishedDoc);
    if (user) clearLocalDraft(user.uid);
    pushToast("info", "Discarded unsaved local changes.");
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
    pushToast("info", "Cleared portfolio content to blank. Edit & click Publish.");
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
          ? "For security, please sign out, sign back in, and try deleting your account again."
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

  const handleTriggerImport = () => {
    fileInputRef.current?.click();
  };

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
      pushToast("success", "Imported JSON into draft. Review and click Publish.");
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

  return (
    <div className="flex min-h-screen bg-bg text-ink-body">
      {/* Hidden JSON Import Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleImportFile}
      />

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ================= SIDEBAR ================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/8 bg-surface transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Admin navigation"
      >
        <div className="flex h-16 items-center justify-between border-b border-white/8 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent/35 bg-accent/12 font-mono text-xs font-bold text-accent">
              {draftDoc.content.profile.shortMark || "PS"}
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-semibold text-ink">
                Portfolio
              </p>
              <p className="font-mono text-[10px] text-ink-muted">
                Admin Studio
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-white/5 hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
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
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-accent/12 text-accent"
                    : "text-ink-muted hover:bg-white/5 hover:text-ink"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {count !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                      item.id === "messages" && unreadMessages > 0
                        ? "bg-accent font-semibold text-bg"
                        : active
                          ? "bg-accent/20 text-accent"
                          : "bg-white/6 text-ink-muted"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-white/8 p-4">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span
              className={`h-2 w-2 rounded-full ${
                isDirty ? "bg-amber-400" : "bg-accent"
              }`}
            />
            <span>
              {isDirty
                ? "Local draft modified"
                : isDemoMode
                  ? "Demo saved locally"
                  : "Synced with cloud"}
            </span>
          </div>
          <a
            href={isDirty ? "/preview" : `/p/${draftDoc.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl border border-white/10 bg-bg/60 px-3 py-2 text-xs font-medium text-ink transition hover:border-accent/40 hover:text-accent"
          >
            <span>{isDirty ? "Preview Draft" : "View Live Site"}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </aside>

      {/* ================= MAIN AREA ================= */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-white/8 bg-bg/85 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-ink hover:bg-white/5 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-semibold text-ink sm:text-xl">
                {activeNav.title}
              </h1>
              <p className="hidden truncate text-xs text-ink-muted sm:block">
                {activeNav.subtitle}
              </p>
            </div>
            {isDirty && (
              <span className="shrink-0 rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-amber-300">
                Unsaved draft
              </span>
            )}
            {isDemoMode && (
              <span className="hidden shrink-0 rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-sky-300 md:inline-flex">
                Demo Mode
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isDirty && (
              <button
                type="button"
                onClick={handleDiscard}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-rose-400/40 hover:text-rose-300"
              >
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={handleExportJson}
              className="hidden rounded-lg border border-white/12 bg-surface px-3 py-1.5 text-xs font-medium text-ink transition hover:border-accent/40 hover:text-accent sm:inline-flex"
            >
              Save JSON
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-bg transition hover:bg-accent-dim disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{saving ? "Publishing…" : "Publish"}</span>
            </button>
          </div>
        </header>

        {/* Email verification banner */}
        {user && !user.isDemo && !user.emailVerified && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/25 bg-amber-400/8 px-4 py-2.5 text-xs text-amber-200 sm:px-6 lg:px-8">
            <span>
              Your email ({user.email}) is not verified yet. Verify it to keep your account secure.
            </span>
            <button
              type="button"
              disabled={verifyingEmail}
              onClick={handleResendVerification}
              className="rounded-lg border border-amber-300/40 px-3 py-1 font-medium text-amber-100 hover:bg-amber-400/15 disabled:opacity-60"
            >
              {verifyingEmail ? "Sending…" : "Send Verification Email"}
            </button>
          </div>
        )}

        {/* Main Panel */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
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
                  prev ? { ...prev, content: { ...prev.content, projects } } : prev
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
      </div>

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
