import type {
  CertificateData,
  EditableContent,
  ExperienceData,
  ExtraSocialLink,
  PortfolioDocument,
  ProjectData,
  SkillGroupData,
  SocialPlatform,
  ThemeConfig,
  ThemeId,
} from "../types/portfolio";
import { makeId, THEME_PRESETS } from "./defaults";

const VALID_THEMES = new Set<ThemeId>(THEME_PRESETS.map((t) => t.id));

export const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "app",
  "auth",
  "dashboard",
  "login",
  "logout",
  "new",
  "p",
  "preview",
  "pricing",
  "settings",
  "signup",
  "signin",
  "u",
  "user",
  "users",
]);

export function validateUsername(raw: string): string | null {
  const slug = raw.trim().toLowerCase();
  if (slug.length < 3) return "Username must be at least 3 characters.";
  if (slug.length > 30) return "Username must be 30 characters or fewer.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return "Use lowercase letters, numbers, and single hyphens only.";
  }
  if (RESERVED_USERNAMES.has(slug)) {
    return "That username is reserved. Please pick another.";
  }
  return null;
}

export function safeUrl(url = ""): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch {
    return "";
  }
  return "";
}

export function safeColor(color = "", fallback = "#00f59b"): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(color.trim()) ? color.trim() : fallback;
}

export function normalizeUrlInput(url = ""): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/")) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  // Block unsafe schemes explicitly
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidUrlOrEmpty(url = ""): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > 2000) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidEmailOrEmpty(email = ""): boolean {
  const trimmed = email.trim();
  if (!trimmed) return true;
  if (trimmed.length > 254) return false;
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed);
}

export function getContrastTextColor(hexColor: string): "#090d11" | "#ffffff" {
  const raw = hexColor.trim().replace("#", "");
  let full = raw;
  if (raw.length === 3 || raw.length === 4) {
    full = raw
      .slice(0, 3)
      .split("")
      .map((ch) => ch + ch)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}/.test(full)) return "#090d11";
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.45 ? "#090d11" : "#ffffff";
}

export function preparePortfolioForSave(portfolio: PortfolioDocument): {
  sanitized: PortfolioDocument;
  error: string | null;
} {
  const normalizedUsername = portfolio.username.trim().toLowerCase();
  const usernameErr = validateUsername(normalizedUsername);
  if (usernameErr) {
    return { sanitized: portfolio, error: usernameErr };
  }

  const p = portfolio.content.profile;
  const email = p.email.trim();
  if (!isValidEmailOrEmpty(email)) {
    return {
      sanitized: portfolio,
      error: "Please enter a valid public email address (or leave it blank) in Profile & Bio.",
    };
  }

  const resumeUrl = normalizeUrlInput(p.resumeUrl);
  const github = normalizeUrlInput(p.socials.github);
  const linkedin = normalizeUrlInput(p.socials.linkedin);

  if (!isValidUrlOrEmpty(resumeUrl)) {
    return {
      sanitized: portfolio,
      error: "Resume URL must be a valid http(s) link or relative path.",
    };
  }
  if (!isValidUrlOrEmpty(github)) {
    return {
      sanitized: portfolio,
      error: "GitHub URL must be a valid http(s) link.",
    };
  }
  if (!isValidUrlOrEmpty(linkedin)) {
    return {
      sanitized: portfolio,
      error: "LinkedIn URL must be a valid http(s) link.",
    };
  }

  const normalizedProjects = portfolio.content.projects.map((proj) => ({
    ...proj,
    image: normalizeUrlInput(proj.image),
    liveUrl: normalizeUrlInput(proj.liveUrl),
    repoUrl: normalizeUrlInput(proj.repoUrl),
  }));

  for (const proj of normalizedProjects) {
    if (!isValidUrlOrEmpty(proj.liveUrl)) {
      return {
        sanitized: portfolio,
        error: `Project "${proj.title}" has an invalid Live URL.`,
      };
    }
    if (!isValidUrlOrEmpty(proj.repoUrl)) {
      return {
        sanitized: portfolio,
        error: `Project "${proj.title}" has an invalid Repository URL.`,
      };
    }
    if (!isValidUrlOrEmpty(proj.image)) {
      return {
        sanitized: portfolio,
        error: `Project "${proj.title}" has an invalid Preview Image URL.`,
      };
    }
  }

  const normalizedCertificates = portfolio.content.certificates.map((cert) => ({
    ...cert,
    credentialUrl: normalizeUrlInput(cert.credentialUrl),
  }));

  for (const cert of normalizedCertificates) {
    if (!isValidUrlOrEmpty(cert.credentialUrl)) {
      return {
        sanitized: portfolio,
        error: `Credential "${cert.title}" has an invalid verification URL.`,
      };
    }
  }

  const avatarUrl = normalizeUrlInput(portfolio.content.avatarUrl ?? "");
  if (!isValidUrlOrEmpty(avatarUrl)) {
    return {
      sanitized: portfolio,
      error: "Profile photo URL must be a valid http(s) link or relative path.",
    };
  }

  const normalizedExtraSocials: ExtraSocialLink[] = (
    portfolio.content.extraSocials ?? []
  ).map((item) => ({
    ...item,
    label: item.label.trim().slice(0, 80),
    url: normalizeUrlInput(item.url),
  }));

  for (const s of normalizedExtraSocials) {
    if (!isValidUrlOrEmpty(s.url)) {
      return {
        sanitized: portfolio,
        error: `Extra social link "${s.label || s.platform}" has an invalid URL.`,
      };
    }
  }

  const sanitized: PortfolioDocument = {
    ...portfolio,
    username: normalizedUsername,
    theme: normalizeTheme(portfolio.theme),
    content: {
      ...portfolio.content,
      profile: {
        ...p,
        name: p.name.trim(),
        shortMark: p.shortMark.trim().slice(0, 10),
        role: p.role.trim(),
        status: p.status.trim(),
        headline: p.headline.trim(),
        bio: p.bio.trim(),
        aboutParagraphs: p.aboutParagraphs.map((para) => para.trim()).filter(Boolean),
        education: {
          degree: p.education.degree.trim(),
          specialization: p.education.specialization.trim(),
          institution: p.education.institution.trim(),
        },
        email,
        resumeUrl,
        socials: {
          github,
          githubLabel: p.socials.githubLabel.trim(),
          linkedin,
          linkedinLabel: p.socials.linkedinLabel.trim(),
        },
      },
      projects: normalizedProjects,
      certificates: normalizedCertificates,
      experience: (portfolio.content.experience ?? []).map((exp) => ({
        ...exp,
        role: exp.role.trim(),
        company: exp.company.trim(),
        period: exp.period.trim(),
        location: (exp.location ?? "").trim(),
        description: (exp.description ?? "").trim(),
        current: Boolean(exp.current),
      })),
      avatarUrl,
      extraSocials: normalizedExtraSocials.filter((s) => Boolean(s.url)),
    },
  };

  return { sanitized, error: null };
}

export function normalizeTheme(raw: unknown): ThemeConfig {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Partial<ThemeConfig>;
  const id: ThemeId =
    obj.id && VALID_THEMES.has(obj.id) ? obj.id : "obsidian-emerald";
  const preset = THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];

  const heroLayout =
    obj.heroLayout === "left" ||
    obj.heroLayout === "centered" ||
    obj.heroLayout === "bento" ||
    obj.heroLayout === "sidebar" ||
    obj.heroLayout === "newspaper" ||
    obj.heroLayout === "showcase"
      ? obj.heroLayout
      : preset.defaults.heroLayout;

  const cardStyle =
    obj.cardStyle === "solid" ||
    obj.cardStyle === "glass" ||
    obj.cardStyle === "outline" ||
    obj.cardStyle === "brutalist"
      ? obj.cardStyle
      : preset.defaults.cardStyle;

  const radius =
    obj.radius === "sharp" || obj.radius === "soft" || obj.radius === "rounded"
      ? obj.radius
      : preset.defaults.radius;

  const bgPattern =
    obj.bgPattern === "dots" ||
    obj.bgPattern === "grid" ||
    obj.bgPattern === "glow" ||
    obj.bgPattern === "plain"
      ? obj.bgPattern
      : preset.defaults.bgPattern;

  const fontPair =
    obj.fontPair === "space-inter" ||
    obj.fontPair === "jakarta" ||
    obj.fontPair === "serif-inter" ||
    obj.fontPair === "mono"
      ? obj.fontPair
      : preset.defaults.fontPair;

  return {
    id,
    accentColor: safeColor(obj.accentColor, preset.defaultAccent),
    heroLayout,
    cardStyle,
    radius,
    bgPattern,
    fontPair,
  };
}

export function normalizeImportedJson(raw: unknown): {
  content: EditableContent;
  theme?: ThemeConfig;
} {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid JSON file: expected an object.");
  }

  const obj = raw as Record<string, unknown>;
  const source =
    obj.content && typeof obj.content === "object"
      ? (obj.content as Record<string, unknown>)
      : obj;

  if (
    !source.profile ||
    typeof source.profile !== "object" ||
    !Array.isArray(source.projects) ||
    !Array.isArray(source.certificates) ||
    !Array.isArray(source.skills)
  ) {
    throw new Error(
      "JSON must include profile, projects, certificates, and skills fields."
    );
  }

  const rawProfile = source.profile as Record<string, unknown>;
  const rawEdu = (rawProfile.education ?? {}) as Record<string, unknown>;
  const rawSocials = (rawProfile.socials ?? {}) as Record<string, unknown>;

  const str = (val: unknown, fallback = "") =>
    typeof val === "string" ? val : fallback;

  const projects: ProjectData[] = source.projects.map((item) => {
    const p = (item && typeof item === "object" ? item : {}) as Record<
      string,
      unknown
    >;
    return {
      id: typeof p.id === "string" && p.id ? p.id : makeId("proj"),
      title: str(p.title, "Untitled Project"),
      tagline: str(p.tagline),
      description: str(p.description),
      image: str(p.image),
      imageAlt: str(p.imageAlt),
      imageFit: p.imageFit === "contain" ? "contain" : "cover",
      imageBg: safeColor(str(p.imageBg), "#151d26"),
      tags: Array.isArray(p.tags)
        ? p.tags.filter((t): t is string => typeof t === "string" && Boolean(t.trim()))
        : [],
      liveUrl: str(p.liveUrl),
      repoUrl: str(p.repoUrl),
      featured: Boolean(p.featured),
      year: str(p.year),
    };
  });

  const certificates: CertificateData[] = source.certificates.map((item) => {
    const c = (item && typeof item === "object" ? item : {}) as Record<
      string,
      unknown
    >;
    return {
      id: typeof c.id === "string" && c.id ? c.id : makeId("cert"),
      title: str(c.title, "Untitled Credential"),
      issuer: str(c.issuer),
      type: c.type === "achievement" ? "achievement" : "certificate",
      year: str(c.year),
      description: str(c.description),
      credentialUrl: str(c.credentialUrl),
    };
  });

  const skills: SkillGroupData[] = source.skills.map((item) => {
    const s = (item && typeof item === "object" ? item : {}) as Record<
      string,
      unknown
    >;
    return {
      id: typeof s.id === "string" && s.id ? s.id : makeId("skill"),
      category: str(s.category, "General"),
      summary: str(s.summary),
      items: Array.isArray(s.items)
        ? s.items.filter((i): i is string => typeof i === "string" && Boolean(i.trim()))
        : [],
    };
  });

  const experience: ExperienceData[] = Array.isArray(source.experience)
    ? source.experience.map((item) => {
        const exp = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        return {
          id: typeof exp.id === "string" && exp.id ? exp.id : makeId("exp"),
          role: str(exp.role, "Role"),
          company: str(exp.company),
          period: str(exp.period),
          location: str(exp.location),
          description: str(exp.description),
          current: Boolean(exp.current),
        };
      })
    : [];

  const VALID_PLATFORMS = new Set<SocialPlatform>([
    "x",
    "youtube",
    "leetcode",
    "codepen",
    "instagram",
    "website",
    "custom",
  ]);

  const extraSocials: ExtraSocialLink[] = Array.isArray(source.extraSocials)
    ? source.extraSocials.map((item) => {
        const s = (item && typeof item === "object" ? item : {}) as Record<
          string,
          unknown
        >;
        const plat = str(s.platform, "custom") as SocialPlatform;
        return {
          id: typeof s.id === "string" && s.id ? s.id : makeId("soc"),
          platform: VALID_PLATFORMS.has(plat) ? plat : "custom",
          label: str(s.label, "Link"),
          url: str(s.url),
        };
      })
    : [];

  const content: EditableContent = {
    profile: {
      name: str(rawProfile.name, "Your Name"),
      shortMark: str(rawProfile.shortMark, "YN").slice(0, 3).toUpperCase(),
      role: str(rawProfile.role),
      status: str(rawProfile.status),
      headline: str(rawProfile.headline),
      bio: str(rawProfile.bio),
      aboutParagraphs: Array.isArray(rawProfile.aboutParagraphs)
        ? rawProfile.aboutParagraphs.filter(
            (p): p is string => typeof p === "string" && Boolean(p.trim())
          )
        : [],
      education: {
        degree: str(rawEdu.degree),
        specialization: str(rawEdu.specialization),
        institution: str(rawEdu.institution),
      },
      email: str(rawProfile.email),
      resumeUrl: str(rawProfile.resumeUrl),
      socials: {
        github: str(rawSocials.github),
        githubLabel: str(rawSocials.githubLabel),
        linkedin: str(rawSocials.linkedin),
        linkedinLabel: str(rawSocials.linkedinLabel),
      },
    },
    projects,
    certificates,
    skills,
    experience,
    avatarUrl: str(source.avatarUrl),
    extraSocials,
  };

  return {
    content,
    theme: obj.theme ? normalizeTheme(obj.theme) : undefined,
  };
}
