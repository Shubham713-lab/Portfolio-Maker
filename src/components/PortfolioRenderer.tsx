import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Menu,
  Search,
  Send,
  Terminal,
  Trophy,
  X,
} from "lucide-react";
import type { PortfolioDocument } from "../types/portfolio";
import { getContrastTextColor, safeUrl } from "../lib/validation";
import { resolveTheme } from "../lib/themeStyles";
import {
  recordPortfolioEvent,
  sendContactMessage,
} from "../lib/portfolioService";

interface PortfolioRendererProps {
  portfolio: PortfolioDocument;
  isPreview?: boolean;
  isExample?: boolean;
  embedded?: boolean;
}

export const PortfolioRenderer: React.FC<PortfolioRendererProps> = ({
  portfolio,
  isPreview = false,
  isExample = false,
  embedded = false,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [projectSearch, setProjectSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("all");

  // Built-in Contact Form state
  const [cName, setCName] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cSubject, setCSubject] = useState("");
  const [cMessage, setCMessage] = useState("");
  const [cSending, setCSending] = useState(false);
  const [cError, setCError] = useState<string | null>(null);
  const [cSent, setCSent] = useState(false);

  const { content, theme } = portfolio;
  const { profile, projects, certificates, skills } = content;
  const experience = content.experience ?? [];
  const avatarUrl = safeUrl(content.avatarUrl ?? "");
  const extraSocials = (content.extraSocials ?? [])
    .map((s) => ({ ...s, href: safeUrl(s.url) }))
    .filter((s) => Boolean(s.href));
  const trackClick = (kind: "project" | "resume") => {
    if (!isPreview && !isExample && !embedded) {
      void recordPortfolioEvent(portfolio.ownerId, kind);
    }
  };

  const rt = resolveTheme(theme);
  const { accent, isLight, isTerminal, isBrutalist } = rt;
  const isSidebar = rt.heroLayout === "sidebar";
  const accentTextOnSolid = getContrastTextColor(accent);
  const hasBanner = (isPreview || isExample) && !embedded;
  const featuredProject = projects.find((p) => p.featured) ?? projects[0] ?? null;

  const cardStyleObj: React.CSSProperties = {
    backgroundColor: rt.surfaceColor,
    borderColor: rt.borderColor,
    borderWidth: isBrutalist ? "2px" : "1px",
    boxShadow: isBrutalist
      ? isLight
        ? "4px 4px 0 #0a0a0a"
        : `4px 4px 0 ${accent}`
      : undefined,
    backdropFilter: rt.cardStyle === "glass" ? "blur(14px)" : undefined,
  };

  const elevatedStyleObj: React.CSSProperties = {
    backgroundColor: rt.elevatedColor,
    borderColor: rt.borderColor,
    color: rt.bodyColor,
  };

  const githubUrl = safeUrl(profile.socials.github);
  const linkedinUrl = safeUrl(profile.socials.linkedin);
  const resumeUrl = safeUrl(profile.resumeUrl);

  const navLinks = [
    { href: "#about", label: "About" },
    { href: "#projects", label: "Projects" },
    ...(experience.length > 0 ? [{ href: "#experience", label: "Experience" }] : []),
    ...(skills.length > 0 ? [{ href: "#skills", label: "Skills" }] : []),
    ...(certificates.length > 0
      ? [{ href: "#credentials", label: "Credentials" }]
      : []),
    { href: "#contact", label: "Contact" },
  ];

  const allTags = Array.from(
    new Set(projects.flatMap((p) => p.tags.map((t) => t.trim()).filter(Boolean)))
  ).slice(0, 8);

  const q = projectSearch.trim().toLowerCase();
  const visibleProjects = projects.filter((p) => {
    if (selectedTag !== "all" && !p.tags.includes(selectedTag)) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCError(null);
    setCSent(false);
    if (isExample || embedded) {
      setCSent(true);
      setCName("");
      setCEmail("");
      setCSubject("");
      setCMessage("");
      return;
    }
    setCSending(true);
    try {
      await sendContactMessage(portfolio.ownerId, {
        name: cName,
        email: cEmail,
        subject: cSubject,
        message: cMessage,
      });
      setCSent(true);
      setCName("");
      setCEmail("");
      setCSubject("");
      setCMessage("");
    } catch (err) {
      setCError(
        err instanceof Error
          ? err.message
          : "Could not send message. Please try emailing directly."
      );
    } finally {
      setCSending(false);
    }
  };

  const sectionLabel = (num: string, label: string) => (
    <p
      className="font-mono text-xs uppercase tracking-widest"
      style={{ color: accent }}
    >
      {isTerminal ? `// ${label.toLowerCase()}` : `${num} / ${label}`}
    </p>
  );

  const renderHeroStatus = () =>
    profile.status ? (
      <div
        className={`mb-6 inline-flex items-center gap-2 border px-3.5 py-1.5 font-mono text-xs ${rt.chipRadiusClass}`}
        style={{
          borderColor: isBrutalist ? rt.borderColor : `${accent}45`,
          backgroundColor: isTerminal ? "transparent" : `${accent}14`,
          color: accent,
        }}
      >
        {isTerminal ? (
          <Terminal className="h-3.5 w-3.5" />
        ) : (
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: accent }}
          />
        )}
        <span>{profile.status}</span>
      </div>
    ) : null;

  const renderHeroActions = (center = false) => (
    <div
      className={`mt-9 flex flex-wrap items-center gap-3.5 ${
        center ? "justify-center" : ""
      }`}
    >
      <a
        href="#projects"
        className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold transition hover:opacity-90 ${rt.btnRadiusClass}`}
        style={{
          backgroundColor: accent,
          color: accentTextOnSolid,
          border: isBrutalist
            ? `2px solid ${isLight ? "#0a0a0a" : "#ffffff"}`
            : undefined,
        }}
      >
        <span>{isTerminal ? "$ view --projects" : "View Projects"}</span>
        <ArrowRight className="h-4 w-4" />
      </a>

      <a
        href="#contact"
        className={`inline-flex items-center gap-2 border px-5 py-3 text-sm font-medium transition hover:opacity-90 ${rt.btnRadiusClass}`}
        style={{
          ...cardStyleObj,
          color: rt.inkColor,
        }}
      >
        {isTerminal ? "$ contact" : "Contact Me"}
      </a>

      {resumeUrl && (
        <a
          href={resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackClick("resume")}
          className={`inline-flex items-center gap-2 border px-4 py-3 text-sm font-medium transition hover:opacity-90 ${rt.btnRadiusClass}`}
          style={{
            borderColor: rt.borderColor,
            color: rt.mutedColor,
          }}
        >
          <span>Resume</span>
          <Download className="h-4 w-4" />
        </a>
      )}
    </div>
  );

  return (
    <div
      className="min-h-screen transition-colors"
      style={{
        backgroundColor: rt.bgColor,
        color: rt.bodyColor,
        fontFamily: rt.bodyFont,
      }}
    >
      {!embedded && isPreview && (
        <div className="sticky top-0 z-50 flex items-center justify-between border-b border-amber-400/30 bg-amber-400/15 px-4 py-2 text-xs text-amber-200 backdrop-blur-md">
          <span className="font-mono">
            Draft Preview · {rt.preset.name} ({accent})
          </span>
          <Link
            to="/dashboard"
            className="rounded-md border border-amber-300/40 bg-bg/80 px-2.5 py-1 font-medium text-amber-200 hover:bg-bg"
          >
            Back to Studio
          </Link>
        </div>
      )}

      {!embedded && isExample && !isPreview && (
        <div className="sticky top-0 z-50 flex items-center justify-between border-b border-accent/25 bg-[#090d11]/90 px-4 py-2 text-xs text-[#c9d4e0] backdrop-blur-md">
          <span className="font-mono">
            Sample Portfolio · Built with Portfolio Studio
          </span>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden rounded-md px-2.5 py-1 text-[#8b9cb0] hover:text-white sm:inline-block"
            >
              Home
            </Link>
            <Link
              to="/auth"
              className="rounded-md bg-[#00f59b] px-2.5 py-1 font-semibold text-[#090d11] hover:bg-[#00c97e]"
            >
              Create Yours
            </Link>
          </div>
        </div>
      )}

      {/* Navbar (hidden on desktop when using sticky Sidebar layout) */}
      <header
        className={`${embedded ? "relative" : "sticky"} ${
          hasBanner ? "top-[37px]" : "top-0"
        } z-40 border-b backdrop-blur-md ${isSidebar ? "lg:hidden" : ""}`}
        style={{
          borderColor: rt.borderColor,
          backgroundColor: `${rt.bgColor}d9`,
        }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <a href="#top" className="flex items-center gap-2.5">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={profile.name}
                className={`h-8 w-8 border object-cover ${rt.btnRadiusClass}`}
                style={{ borderColor: isBrutalist ? rt.borderColor : `${accent}55` }}
              />
            ) : (
              <span
                className={`inline-flex h-8 w-8 items-center justify-center border font-mono text-xs font-bold ${rt.btnRadiusClass}`}
                style={{
                  borderColor: isBrutalist ? rt.borderColor : `${accent}55`,
                  backgroundColor: `${accent}1a`,
                  color: accent,
                }}
              >
                {profile.shortMark || "PM"}
              </span>
            )}
            <span
              className="text-sm font-semibold"
              style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
            >
              {profile.name}
            </span>
          </a>

          <nav
            className="hidden items-center gap-6 text-xs font-medium sm:flex"
            style={{ color: rt.mutedColor }}
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition hover:opacity-100"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#contact"
              className={`hidden px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-90 sm:inline-flex ${rt.btnRadiusClass}`}
              style={{ backgroundColor: accent, color: accentTextOnSolid }}
            >
              Let's Talk
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className={`inline-flex h-9 w-9 items-center justify-center border sm:hidden ${rt.btnRadiusClass}`}
              style={{ borderColor: rt.borderColor, color: rt.inkColor }}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            className="border-t px-5 py-3 sm:hidden"
            style={{ borderColor: rt.borderColor, backgroundColor: rt.bgColor }}
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2 text-sm font-medium ${rt.btnRadiusClass}`}
                  style={{ color: rt.inkColor }}
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className={`mt-2 px-3 py-2 text-center text-xs font-semibold ${rt.btnRadiusClass}`}
                style={{ backgroundColor: accent, color: accentTextOnSolid }}
              >
                Let's Talk
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* ===== STRUCTURAL SHELL (Sticky Sidebar vs Full-Width) ===== */}
      <div className={isSidebar ? "mx-auto max-w-[1440px] lg:flex" : ""}>
        {isSidebar && (
          <aside
            className={`border-b p-6 sm:p-8 lg:flex lg:w-[360px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-b-0 ${
              embedded ? "lg:min-h-[540px]" : "lg:sticky lg:top-0 lg:h-screen"
            }`}
            style={{
              borderColor: rt.borderColor,
              backgroundColor: rt.surfaceColor,
            }}
          >
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={profile.name}
                    className={`h-14 w-14 shrink-0 border object-cover ${rt.btnRadiusClass}`}
                    style={{
                      borderColor: isBrutalist ? rt.borderColor : `${accent}55`,
                      boxShadow: isBrutalist
                        ? isLight
                          ? "3px 3px 0 #0a0a0a"
                          : `3px 3px 0 ${accent}`
                        : undefined,
                    }}
                  />
                ) : (
                  <span
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center border font-mono text-sm font-bold ${rt.btnRadiusClass}`}
                    style={{
                      borderColor: isBrutalist ? rt.borderColor : `${accent}55`,
                      backgroundColor: `${accent}18`,
                      color: accent,
                      boxShadow: isBrutalist
                        ? isLight
                          ? "3px 3px 0 #0a0a0a"
                          : `3px 3px 0 ${accent}`
                        : undefined,
                    }}
                  >
                    {profile.shortMark || "PM"}
                  </span>
                )}
                <div className="min-w-0">
                  <h1
                    className="truncate text-2xl font-bold tracking-tight"
                    style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                  >
                    {profile.name}
                  </h1>
                  <p className="truncate text-xs" style={{ color: accent }}>
                    {profile.role || "Software Developer"}
                  </p>
                </div>
              </div>

              {profile.status && (
                <div
                  className={`inline-flex items-center gap-2 border px-3 py-1 font-mono text-[11px] ${rt.chipRadiusClass}`}
                  style={{
                    borderColor: isBrutalist ? rt.borderColor : `${accent}40`,
                    backgroundColor: `${accent}12`,
                    color: accent,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <span>{profile.status}</span>
                </div>
              )}

              {profile.headline && (
                <p
                  className="text-base font-medium leading-snug"
                  style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                >
                  {profile.headline}
                </p>
              )}

              {profile.bio && (
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: rt.mutedColor }}
                >
                  {profile.bio}
                </p>
              )}

              {/* Sidebar Jump Navigation */}
              <nav className="hidden space-y-1 border-t pt-5 lg:block" style={{ borderColor: rt.borderColor }}>
                {navLinks.map((link, idx) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3 py-1.5 font-mono text-xs uppercase tracking-wider transition hover:opacity-100"
                    style={{ color: rt.mutedColor }}
                  >
                    <span style={{ color: accent }}>
                      0{idx + 1}
                    </span>
                    <span>{link.label}</span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="mt-6 space-y-3 border-t pt-5" style={{ borderColor: rt.borderColor }}>
              <div className="flex flex-wrap gap-2">
                <a
                  href="#contact"
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold transition hover:opacity-90 ${rt.btnRadiusClass}`}
                  style={{ backgroundColor: accent, color: accentTextOnSolid }}
                >
                  <span>Contact</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                {resumeUrl && (
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackClick("resume")}
                    className={`inline-flex items-center justify-center gap-1.5 border px-3 py-2 text-xs font-medium ${rt.btnRadiusClass}`}
                    style={{ borderColor: rt.borderColor, color: rt.inkColor }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Resume</span>
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className={`inline-flex h-8 w-8 items-center justify-center border ${rt.btnRadiusClass}`}
                    style={{ borderColor: rt.borderColor, color: rt.inkColor }}
                  >
                    <Github className="h-3.5 w-3.5" />
                  </a>
                )}
                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className={`inline-flex h-8 w-8 items-center justify-center border ${rt.btnRadiusClass}`}
                    style={{ borderColor: rt.borderColor, color: rt.inkColor }}
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                  </a>
                )}
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    aria-label="Email"
                    className={`inline-flex h-8 w-8 items-center justify-center border ${rt.btnRadiusClass}`}
                    style={{ borderColor: rt.borderColor, color: rt.inkColor }}
                  >
                    <Mail className="h-3.5 w-3.5" />
                  </a>
                )}
                {extraSocials.slice(0, 4).map((s) => (
                  <a
                    key={s.id}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={s.label}
                    aria-label={s.label}
                    className={`inline-flex h-8 w-8 items-center justify-center border ${rt.btnRadiusClass}`}
                    style={{ borderColor: rt.borderColor, color: rt.inkColor }}
                  >
                    <Globe className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </aside>
        )}

        <div className={isSidebar ? "min-w-0 flex-1" : ""}>
      {/* Hero (omitted when Sidebar layout acts as persistent Hero) */}
      {!isSidebar && (
      <section
        id="top"
        className={`relative flex ${
          embedded ? "min-h-[420px] py-14" : "min-h-[82vh] pt-16 pb-16"
        } items-center overflow-hidden`}
      >
        {rt.patternClass && (
          <div
            className={`${rt.patternClass} pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_40%,transparent_100%)]`}
            aria-hidden="true"
          />
        )}
        {rt.bgPattern !== "plain" && !isBrutalist && (
          <div
            className="pointer-events-none absolute top-[-10rem] left-1/2 h-[30rem] w-[48rem] -translate-x-1/2 rounded-full blur-[120px]"
            style={{
              backgroundColor: accent,
              opacity: isLight ? 0.08 : rt.bgPattern === "glow" ? 0.24 : 0.12,
            }}
            aria-hidden="true"
          />
        )}

        <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
          {rt.heroLayout === "bento" ? (
            /* ===== BENTO HERO LAYOUT ===== */
            <div className="grid gap-4 lg:grid-cols-12">
              <div
                className={`border p-7 sm:p-10 lg:col-span-8 ${rt.cardRadiusClass}`}
                style={cardStyleObj}
              >
                {renderHeroStatus()}
                <h1
                  className="text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl lg:text-[3.6rem]"
                  style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                >
                  Hi, I'm <span style={{ color: accent }}>{profile.name}</span>.
                </h1>
                {profile.headline && (
                  <p
                    className="mt-4 max-w-2xl text-lg font-medium opacity-90 sm:text-xl"
                    style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                  >
                    {profile.headline}
                  </p>
                )}
                {profile.bio && (
                  <p
                    className="mt-4 max-w-2xl text-sm leading-relaxed sm:text-base"
                    style={{ color: rt.mutedColor }}
                  >
                    {profile.bio}
                  </p>
                )}
                {renderHeroActions(false)}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
                <div
                  className={`flex flex-col justify-between border p-6 ${rt.cardRadiusClass}`}
                  style={cardStyleObj}
                >
                  <p
                    className="font-mono text-[10px] uppercase tracking-widest"
                    style={{ color: accent }}
                  >
                    Role & Focus
                  </p>
                  <p
                    className="mt-3 text-lg font-semibold leading-snug"
                    style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                  >
                    {profile.role || "Software Developer"}
                  </p>
                  <p className="mt-2 text-xs" style={{ color: rt.mutedColor }}>
                    {profile.education.institution || profile.education.degree || "Independent Builder"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div
                    className={`border p-5 ${rt.cardRadiusClass}`}
                    style={cardStyleObj}
                  >
                    <p
                      className="text-3xl font-bold"
                      style={{ color: accent, fontFamily: rt.displayFont }}
                    >
                      {projects.length}
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-wider" style={{ color: rt.mutedColor }}>
                      Projects
                    </p>
                  </div>
                  <div
                    className={`border p-5 ${rt.cardRadiusClass}`}
                    style={cardStyleObj}
                  >
                    <p
                      className="text-3xl font-bold"
                      style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                    >
                      {skills.reduce((sum, g) => sum + g.items.length, 0)}
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-wider" style={{ color: rt.mutedColor }}>
                      Skills
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : rt.heroLayout === "centered" ? (
            /* ===== CENTERED HERO LAYOUT ===== */
            <div className="mx-auto max-w-3xl text-center">
              {renderHeroStatus()}
              <h1
                className="text-4xl leading-[1.08] font-bold tracking-tight sm:text-6xl"
                style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
              >
                {isTerminal && <span style={{ color: accent }}>&gt; </span>}
                Hi, I'm <span style={{ color: accent }}>{profile.name}</span>.
              </h1>
              {profile.headline && (
                <p
                  className="mx-auto mt-5 max-w-2xl text-xl font-medium opacity-90 sm:text-2xl"
                  style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                >
                  {profile.headline}
                </p>
              )}
              {profile.bio && (
                <p
                  className="mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg"
                  style={{ color: rt.mutedColor }}
                >
                  {profile.bio}
                </p>
              )}
              {renderHeroActions(true)}

              <dl
                className="mt-14 grid grid-cols-1 gap-4 border-t pt-7 sm:grid-cols-3 sm:gap-8"
                style={{ borderColor: rt.borderColor }}
              >
                <div>
                  <dt className="font-mono text-xs uppercase tracking-wider" style={{ color: rt.mutedColor }}>
                    Role
                  </dt>
                  <dd className="mt-1 text-sm font-medium" style={{ color: rt.inkColor }}>
                    {profile.role || "Software Developer"}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-wider" style={{ color: rt.mutedColor }}>
                    Education
                  </dt>
                  <dd className="mt-1 text-sm font-medium" style={{ color: rt.inkColor }}>
                    {profile.education.institution || profile.education.degree || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-wider" style={{ color: rt.mutedColor }}>
                    Projects Shipped
                  </dt>
                  <dd className="mt-1 text-sm font-medium" style={{ color: rt.inkColor }}>
                    {projects.length} public builds
                  </dd>
                </div>
              </dl>
            </div>
          ) : rt.heroLayout === "newspaper" ? (
            /* ===== NEWSPAPER BROADSHEET MASTHEAD ===== */
            <div className="mx-auto max-w-5xl">
              <div
                className="border-t-2 border-b py-2.5 font-mono text-[11px] uppercase tracking-[0.2em]"
                style={{ borderColor: rt.inkColor, color: rt.mutedColor }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>VOL. {new Date().getFullYear()} · PORTFOLIO EDITION</span>
                  <span style={{ color: accent }}>{profile.status || "AVAILABLE FOR HIRE"}</span>
                  <span>{profile.role || "DEVELOPER"}</span>
                </div>
              </div>

              <div
                className="border-b-4 py-8 text-center sm:py-12"
                style={{ borderColor: rt.inkColor }}
              >
                <h1
                  className="text-5xl leading-none font-bold tracking-tight uppercase sm:text-7xl"
                  style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                >
                  {profile.name}
                </h1>
                {profile.headline && (
                  <p
                    className="mx-auto mt-4 max-w-2xl text-lg italic opacity-85 sm:text-xl"
                    style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                  >
                    “{profile.headline}”
                  </p>
                )}
              </div>

              <div
                className="grid gap-6 border-b py-6 sm:grid-cols-12"
                style={{ borderColor: rt.borderColor }}
              >
                <div className="sm:col-span-8">
                  <p
                    className="font-mono text-[10px] uppercase tracking-widest"
                    style={{ color: accent }}
                  >
                    Lead Dispatch
                  </p>
                  <p
                    className="mt-2 text-sm leading-relaxed sm:text-base"
                    style={{ color: rt.bodyColor }}
                  >
                    {profile.bio}
                  </p>
                  {renderHeroActions(false)}
                </div>
                <div
                  className="space-y-3 border-t pt-4 sm:col-span-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6"
                  style={{ borderColor: rt.borderColor }}
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: rt.mutedColor }}>
                      Education
                    </p>
                    <p className="mt-0.5 text-sm font-semibold" style={{ color: rt.inkColor }}>
                      {profile.education.institution || profile.education.degree || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: rt.mutedColor }}>
                      Catalog Index
                    </p>
                    <p className="mt-0.5 font-mono text-xs" style={{ color: rt.inkColor }}>
                      {projects.length} Projects · {experience.length} Roles ·{" "}
                      {skills.reduce((sum, g) => sum + g.items.length, 0)} Skills
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : rt.heroLayout === "showcase" ? (
            /* ===== SHOWCASE SPLIT HERO ===== */
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                {renderHeroStatus()}
                <h1
                  className="text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl lg:text-[3.5rem]"
                  style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                >
                  Hi, I'm <span style={{ color: accent }}>{profile.name}</span>.
                </h1>
                {profile.headline && (
                  <p
                    className="mt-4 text-lg font-medium opacity-90 sm:text-xl"
                    style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                  >
                    {profile.headline}
                  </p>
                )}
                {profile.bio && (
                  <p
                    className="mt-4 text-sm leading-relaxed sm:text-base"
                    style={{ color: rt.mutedColor }}
                  >
                    {profile.bio}
                  </p>
                )}
                {renderHeroActions(false)}
              </div>

              <div className="lg:col-span-6">
                {featuredProject ? (
                  <div
                    className={`overflow-hidden border ${rt.cardRadiusClass}`}
                    style={cardStyleObj}
                  >
                    <div
                      className="relative flex h-48 items-center justify-center overflow-hidden border-b sm:h-56"
                      style={{
                        backgroundColor: featuredProject.imageBg || "#151d26",
                        borderColor: rt.borderColor,
                      }}
                    >
                      {featuredProject.image ? (
                        <img
                          src={featuredProject.image}
                          alt={featuredProject.imageAlt || featuredProject.title}
                          className={`h-full w-full ${
                            featuredProject.imageFit === "contain"
                              ? "object-contain p-3"
                              : "object-cover object-top"
                          }`}
                        />
                      ) : (
                        <span
                          className="text-5xl font-bold text-white/25"
                          style={{ fontFamily: rt.displayFont }}
                        >
                          {featuredProject.title.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <span
                        className={`absolute top-3 left-3 border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm ${rt.chipRadiusClass}`}
                        style={{
                          borderColor: `${accent}66`,
                          backgroundColor: "rgba(9,13,17,0.8)",
                          color: accent,
                        }}
                      >
                        Spotlight Build
                      </span>
                    </div>
                    <div className="p-6">
                      <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: accent }}>
                        {featuredProject.tagline || "Featured Project"}
                      </p>
                      <h2
                        className="mt-1 text-xl font-bold"
                        style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                      >
                        {featuredProject.title}
                      </h2>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed" style={{ color: rt.mutedColor }}>
                        {featuredProject.description}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {featuredProject.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className={`border px-2 py-0.5 font-mono text-[10px] ${rt.chipRadiusClass}`}
                              style={elevatedStyleObj}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <a
                          href="#projects"
                          className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                          style={{ color: accent }}
                        >
                          <span>See all</span>
                          <ArrowRight className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`border p-8 text-center ${rt.cardRadiusClass}`}
                    style={cardStyleObj}
                  >
                    <p className="font-mono text-xs uppercase tracking-widest" style={{ color: accent }}>
                      {profile.role || "Portfolio"}
                    </p>
                    <p className="mt-3 text-4xl font-bold" style={{ color: rt.inkColor, fontFamily: rt.displayFont }}>
                      {profile.shortMark || "PM"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ===== LEFT HERO LAYOUT ===== */
            <div className="max-w-3xl">
              {renderHeroStatus()}
              <h1
                className="text-4xl leading-[1.08] font-bold tracking-tight sm:text-6xl lg:text-[4rem]"
                style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
              >
                {isTerminal && <span style={{ color: accent }}>&gt;_ </span>}
                Hi, I'm <span style={{ color: accent }}>{profile.name}</span>.
              </h1>
              {profile.headline && (
                <p
                  className="mt-5 max-w-2xl text-xl font-medium opacity-90 sm:text-2xl"
                  style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                >
                  {profile.headline}
                </p>
              )}
              {profile.bio && (
                <p
                  className="mt-5 max-w-2xl text-base leading-relaxed sm:text-lg"
                  style={{ color: rt.mutedColor }}
                >
                  {profile.bio}
                </p>
              )}
              {renderHeroActions(false)}

              <dl
                className="mt-14 grid grid-cols-1 gap-4 border-t pt-7 sm:grid-cols-3 sm:gap-8"
                style={{ borderColor: rt.borderColor }}
              >
                <div>
                  <dt className="font-mono text-xs uppercase tracking-wider" style={{ color: rt.mutedColor }}>
                    Role
                  </dt>
                  <dd className="mt-1 text-sm font-medium" style={{ color: rt.inkColor }}>
                    {profile.role || "Software Developer"}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-wider" style={{ color: rt.mutedColor }}>
                    Education
                  </dt>
                  <dd className="mt-1 text-sm font-medium" style={{ color: rt.inkColor }}>
                    {profile.education.institution || profile.education.degree || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-wider" style={{ color: rt.mutedColor }}>
                    Projects Shipped
                  </dt>
                  <dd className="mt-1 text-sm font-medium" style={{ color: rt.inkColor }}>
                    {projects.length} public builds
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </section>
      )}

      {/* About */}
      <section
        id="about"
        className="scroll-mt-20 border-t py-20 sm:py-24"
        style={{ borderColor: rt.borderColor }}
      >
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {sectionLabel("01", "About")}
            <h2
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
            >
              Building with clarity & curiosity.
            </h2>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {profile.aboutParagraphs.map((p, i) => (
              <p key={i} className="text-base leading-relaxed" style={{ color: rt.mutedColor }}>
                {p}
              </p>
            ))}

            {(profile.education.degree || profile.education.institution) && (
              <div
                className={`mt-6 border p-5 ${rt.cardRadiusClass}`}
                style={cardStyleObj}
              >
                <p
                  className="font-mono text-[10px] uppercase tracking-widest"
                  style={{ color: accent }}
                >
                  Education
                </p>
                <p
                  className="mt-1.5 text-base font-semibold"
                  style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                >
                  {profile.education.degree}
                  {profile.education.specialization
                    ? ` — ${profile.education.specialization}`
                    : ""}
                </p>
                <p className="mt-0.5 text-sm" style={{ color: rt.mutedColor }}>
                  {profile.education.institution}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Projects */}
      <section
        id="projects"
        className="scroll-mt-20 border-t py-20 sm:py-24"
        style={{
          borderColor: rt.borderColor,
          backgroundColor: isLight ? "rgba(15,23,42,0.025)" : "rgba(255,255,255,0.015)",
        }}
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              {sectionLabel("02", "Work")}
              <h2
                className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
              >
                Selected Projects
              </h2>
            </div>

            {projects.length >= 3 && (
              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2"
                  style={{ color: rt.mutedColor }}
                />
                <input
                  type="text"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder="Filter projects…"
                  className={`w-full border py-2 pr-3 pl-9 text-xs focus:outline-none ${rt.btnRadiusClass}`}
                  style={{ ...cardStyleObj, color: rt.inkColor }}
                />
              </div>
            )}
          </div>

          {projects.length >= 3 && allTags.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedTag("all")}
                className={`border px-3 py-1 font-mono text-[11px] transition ${rt.chipRadiusClass}`}
                style={
                  selectedTag === "all"
                    ? { backgroundColor: accent, color: accentTextOnSolid, borderColor: accent }
                    : { borderColor: rt.borderColor, color: rt.mutedColor }
                }
              >
                All
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`border px-3 py-1 font-mono text-[11px] transition ${rt.chipRadiusClass}`}
                  style={
                    selectedTag === tag
                      ? { backgroundColor: accent, color: accentTextOnSolid, borderColor: accent }
                      : { borderColor: rt.borderColor, color: rt.mutedColor }
                  }
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {visibleProjects.length === 0 ? (
            <p className="text-sm" style={{ color: rt.mutedColor }}>
              {projects.length === 0
                ? "Projects coming soon."
                : "No projects match your current filter."}
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((project) => {
                const live = safeUrl(project.liveUrl);
                const repo = safeUrl(project.repoUrl);
                const isContain = project.imageFit === "contain";
                return (
                  <article
                    key={project.id}
                    className={`group flex flex-col overflow-hidden border transition-all duration-300 ${rt.cardRadiusClass}`}
                    style={cardStyleObj}
                  >
                    <div
                      style={{
                        backgroundColor: project.imageBg || "#151d26",
                        borderColor: rt.borderColor,
                      }}
                      className={`relative h-40 overflow-hidden border-b ${
                        isContain
                          ? "flex items-center justify-center p-2.5"
                          : "flex items-center justify-center"
                      }`}
                    >
                      {project.image ? (
                        <img
                          src={project.image}
                          alt={project.imageAlt || project.title}
                          loading="lazy"
                          className={`transition-transform duration-500 group-hover:scale-[1.04] ${
                            isContain
                              ? "h-full w-full object-contain"
                              : "h-full w-full object-cover object-top"
                          }`}
                        />
                      ) : (
                        <span
                          className="text-3xl font-bold text-white/30"
                          style={{ fontFamily: rt.displayFont }}
                        >
                          {project.title.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      {project.featured && (
                        <span
                          className={`absolute top-2.5 left-2.5 border px-2 py-0.5 font-mono text-[10px] font-medium backdrop-blur-sm ${rt.chipRadiusClass}`}
                          style={{
                            borderColor: `${accent}66`,
                            backgroundColor: "rgba(9,13,17,0.8)",
                            color: accent,
                          }}
                        >
                          Featured
                        </span>
                      )}
                      {project.year && (
                        <span
                          className={`absolute top-2.5 right-2.5 bg-black/65 px-2 py-0.5 font-mono text-[10px] text-slate-200 backdrop-blur-sm ${rt.chipRadiusClass}`}
                        >
                          {project.year}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <p
                        className="truncate font-mono text-[10px] uppercase tracking-wider"
                        style={{ color: accent }}
                      >
                        {project.tagline || "Project"}
                      </p>
                      <h3
                        className="mt-1 truncate text-lg font-semibold"
                        style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                      >
                        {project.title}
                      </h3>
                      <p
                        className="mt-1.5 line-clamp-3 text-xs leading-relaxed"
                        style={{ color: rt.mutedColor }}
                      >
                        {project.description}
                      </p>

                      {project.tags.length > 0 && (
                        <ul className="mt-4 flex flex-wrap gap-1.5">
                          {project.tags.slice(0, 4).map((tag) => (
                            <li
                              key={tag}
                              className={`border px-2 py-0.5 font-mono text-[10px] ${rt.chipRadiusClass}`}
                              style={elevatedStyleObj}
                            >
                              {tag}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-auto flex gap-2 pt-5">
                        {live && (
                          <a
                            href={live}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => trackClick("project")}
                            className={`inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold transition hover:opacity-90 ${rt.btnRadiusClass}`}
                            style={{ backgroundColor: accent, color: accentTextOnSolid }}
                          >
                            <span>Live</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {repo && (
                          <a
                            href={repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => trackClick("project")}
                            className={`inline-flex flex-1 items-center justify-center gap-1.5 border px-3 py-2 text-xs font-medium transition hover:opacity-90 ${rt.btnRadiusClass}`}
                            style={{ borderColor: rt.borderColor, color: rt.inkColor }}
                          >
                            <Code2 className="h-3.5 w-3.5" />
                            <span>Code</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Experience Timeline */}
      {experience.length > 0 && (
        <section
          id="experience"
          className="scroll-mt-20 border-t py-20 sm:py-24"
          style={{ borderColor: rt.borderColor }}
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-12 max-w-2xl">
              {sectionLabel("03", "Experience")}
              <h2
                className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
              >
                Work & Journey
              </h2>
            </div>

            <div className="space-y-4">
              {experience.map((item) => (
                <article
                  key={item.id}
                  className={`border p-6 transition ${rt.cardRadiusClass}`}
                  style={cardStyleObj}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center border ${rt.btnRadiusClass}`}
                        style={{
                          borderColor: `${accent}45`,
                          backgroundColor: `${accent}16`,
                          color: accent,
                        }}
                      >
                        <Briefcase className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className="text-base font-semibold"
                            style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                          >
                            {item.role}
                          </h3>
                          {item.current && (
                            <span
                              className={`border px-2 py-0.5 font-mono text-[10px] ${rt.chipRadiusClass}`}
                              style={{
                                borderColor: `${accent}45`,
                                backgroundColor: `${accent}14`,
                                color: accent,
                              }}
                            >
                              Current
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-medium opacity-90" style={{ color: rt.inkColor }}>
                          {item.company}
                        </p>
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs" style={{ color: rt.mutedColor }}>
                      {item.period && <p>{item.period}</p>}
                      {item.location && (
                        <p className="mt-0.5 inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {item.location}
                        </p>
                      )}
                    </div>
                  </div>
                  {item.description && (
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: rt.mutedColor }}>
                      {item.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section
          id="skills"
          className="scroll-mt-20 border-t py-20 sm:py-24"
          style={{
            borderColor: rt.borderColor,
            backgroundColor: isLight ? "rgba(15,23,42,0.02)" : "rgba(255,255,255,0.01)",
          }}
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-12 max-w-2xl">
              {sectionLabel("04", "Stack")}
              <h2
                className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
              >
                Skills & Tools
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {skills.map((group) => (
                <div
                  key={group.id}
                  className={`border p-6 transition ${rt.cardRadiusClass}`}
                  style={cardStyleObj}
                >
                  <h3
                    className="text-lg font-semibold"
                    style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                  >
                    {group.category}
                  </h3>
                  <p className="mt-1 text-sm" style={{ color: rt.mutedColor }}>
                    {group.summary}
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className={`border px-2.5 py-1 font-mono text-xs ${rt.chipRadiusClass}`}
                        style={elevatedStyleObj}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Credentials */}
      {certificates.length > 0 && (
        <section
          id="credentials"
          className="scroll-mt-20 border-t py-20 sm:py-24"
          style={{ borderColor: rt.borderColor }}
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-12 max-w-2xl">
              {sectionLabel("05", "Credentials")}
              <h2
                className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
              >
                Certificates & Achievements
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {certificates.map((c) => {
                const verify = safeUrl(c.credentialUrl);
                return (
                  <article
                    key={c.id}
                    className={`border p-6 ${rt.cardRadiusClass}`}
                    style={cardStyleObj}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center border ${rt.btnRadiusClass}`}
                          style={{
                            borderColor: `${accent}45`,
                            backgroundColor: `${accent}16`,
                            color: accent,
                          }}
                        >
                          {c.type === "achievement" ? (
                            <Trophy className="h-4 w-4" />
                          ) : (
                            <Award className="h-4 w-4" />
                          )}
                        </span>
                        <div>
                          <p
                            className="font-mono text-[10px] uppercase tracking-wider"
                            style={{ color: accent }}
                          >
                            {c.type}
                          </p>
                          <h3
                            className="text-base font-semibold"
                            style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
                          >
                            {c.title}
                          </h3>
                        </div>
                      </div>
                      {c.year && (
                        <span className="font-mono text-xs" style={{ color: rt.mutedColor }}>
                          {c.year}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm font-medium" style={{ color: rt.inkColor }}>
                      {c.issuer}
                    </p>
                    {c.description && (
                      <p className="mt-1.5 text-xs leading-relaxed" style={{ color: rt.mutedColor }}>
                        {c.description}
                      </p>
                    )}
                    {verify && (
                      <a
                        href={verify}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-1 text-xs font-medium hover:underline"
                        style={{ color: accent }}
                      >
                        <span>View credential</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Contact */}
      <section
        id="contact"
        className="scroll-mt-20 border-t py-20 sm:py-24"
        style={{ borderColor: rt.borderColor }}
      >
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {sectionLabel("06", "Contact")}
            <h2
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: rt.inkColor, fontFamily: rt.displayFont }}
            >
              Let's build something together.
            </h2>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: rt.mutedColor }}>
              Send a message directly here, or reach out via email or socials.
            </p>

            <div className="mt-7 flex flex-col gap-3">
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className={`inline-flex items-center gap-2.5 border px-4 py-3 text-sm font-medium transition hover:opacity-90 ${rt.btnRadiusClass}`}
                  style={{ ...cardStyleObj, color: rt.inkColor }}
                >
                  <Mail className="h-4 w-4 shrink-0" style={{ color: accent }} />
                  <span className="truncate">{profile.email}</span>
                </a>
              )}
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2.5 border px-4 py-3 text-sm font-medium transition hover:opacity-90 ${rt.btnRadiusClass}`}
                  style={{ ...cardStyleObj, color: rt.inkColor }}
                >
                  <Github className="h-4 w-4 shrink-0" style={{ color: accent }} />
                  <span className="truncate">
                    {profile.socials.githubLabel || "GitHub"}
                  </span>
                </a>
              )}
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2.5 border px-4 py-3 text-sm font-medium transition hover:opacity-90 ${rt.btnRadiusClass}`}
                  style={{ ...cardStyleObj, color: rt.inkColor }}
                >
                  <Linkedin className="h-4 w-4 shrink-0" style={{ color: accent }} />
                  <span className="truncate">
                    {profile.socials.linkedinLabel || "LinkedIn"}
                  </span>
                </a>
              )}
              {extraSocials.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2.5 border px-4 py-3 text-sm font-medium transition hover:opacity-90 ${rt.btnRadiusClass}`}
                  style={{ ...cardStyleObj, color: rt.inkColor }}
                >
                  <Globe className="h-4 w-4 shrink-0" style={{ color: accent }} />
                  <span className="truncate">{s.label || s.platform}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleContactSubmit}
              className={`space-y-4 border p-6 sm:p-7 ${rt.cardRadiusClass}`}
              style={cardStyleObj}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium" style={{ color: rt.inkColor }}>
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    placeholder="Alex Smith"
                    className={`w-full border px-3.5 py-2.5 text-sm focus:outline-none ${rt.btnRadiusClass}`}
                    style={elevatedStyleObj}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium" style={{ color: rt.inkColor }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    value={cEmail}
                    onChange={(e) => setCEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`w-full border px-3.5 py-2.5 text-sm focus:outline-none ${rt.btnRadiusClass}`}
                    style={elevatedStyleObj}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium" style={{ color: rt.inkColor }}>
                  Subject
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={cSubject}
                  onChange={(e) => setCSubject(e.target.value)}
                  placeholder="Internship opportunity / Project collaboration"
                  className={`w-full border px-3.5 py-2.5 text-sm focus:outline-none ${rt.btnRadiusClass}`}
                  style={elevatedStyleObj}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium" style={{ color: rt.inkColor }}>
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={3000}
                  value={cMessage}
                  onChange={(e) => setCMessage(e.target.value)}
                  placeholder="Hi! I saw your portfolio and would love to connect..."
                  className={`w-full border px-3.5 py-2.5 text-sm focus:outline-none ${rt.btnRadiusClass}`}
                  style={elevatedStyleObj}
                />
              </div>

              {cError && (
                <p className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
                  {cError}
                </p>
              )}

              {cSent && (
                <div
                  className={`flex items-center gap-2 border px-3.5 py-2.5 text-xs font-medium ${rt.btnRadiusClass}`}
                  style={{
                    borderColor: `${accent}45`,
                    backgroundColor: `${accent}14`,
                    color: accent,
                  }}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    {isExample || embedded
                      ? "Message demo submitted! On live portfolios, this arrives in your inbox."
                      : "Message sent! Thanks for reaching out."}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={cSending}
                className={`inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-semibold transition hover:opacity-90 disabled:opacity-60 sm:w-auto ${rt.btnRadiusClass}`}
                style={{ backgroundColor: accent, color: accentTextOnSolid }}
              >
                {cSending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{cSending ? "Sending…" : "Send Message"}</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8" style={{ borderColor: rt.borderColor }}>
        <div
          className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 text-xs sm:flex-row sm:px-8"
          style={{ color: rt.mutedColor }}
        >
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p className="font-mono">
            Built with{" "}
            <Link to="/" className="hover:underline" style={{ color: accent }}>
              Portfolio Studio
            </Link>
          </p>
        </div>
      </footer>
        </div>
      </div>
    </div>
  );
};
