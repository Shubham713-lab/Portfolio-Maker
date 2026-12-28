export type ThemeId =
  | "obsidian-emerald"
  | "minimal-light"
  | "indigo-glass"
  | "sunset-copper"
  | "forest-sage"
  | "mono-terminal"
  | "bento-studio"
  | "swiss-editorial"
  | "nordic-slate"
  | "tokyo-night"
  | "broadsheet-press"
  | "retro-amber";

export type HeroLayout =
  | "left"
  | "centered"
  | "bento"
  | "sidebar"
  | "newspaper"
  | "showcase";
export type CardStyle = "solid" | "glass" | "outline" | "brutalist";
export type CornerRadius = "sharp" | "soft" | "rounded";
export type BgPattern = "dots" | "grid" | "glow" | "plain";
export type FontPair = "space-inter" | "jakarta" | "serif-inter" | "mono";

export interface ThemeConfig {
  id: ThemeId;
  accentColor: string;
  heroLayout?: HeroLayout;
  cardStyle?: CardStyle;
  radius?: CornerRadius;
  bgPattern?: BgPattern;
  fontPair?: FontPair;
}

export interface EducationInfo {
  degree: string;
  specialization: string;
  institution: string;
}

export interface SocialLinks {
  github: string;
  githubLabel: string;
  linkedin: string;
  linkedinLabel: string;
}

export interface ProfileData {
  name: string;
  shortMark: string;
  role: string;
  status: string;
  headline: string;
  bio: string;
  aboutParagraphs: string[];
  education: EducationInfo;
  email: string;
  resumeUrl: string;
  socials: SocialLinks;
}

export interface ProjectData {
  id: string;
  title: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  imageFit?: "cover" | "contain";
  imageBg?: string;
  tags: string[];
  liveUrl: string;
  repoUrl: string;
  featured?: boolean;
  year?: string;
}

export type CredentialType = "certificate" | "achievement";

export interface CertificateData {
  id: string;
  title: string;
  issuer: string;
  type: CredentialType;
  year?: string;
  description?: string;
  credentialUrl?: string;
}

export interface SkillGroupData {
  id: string;
  category: string;
  summary: string;
  items: string[];
}

export interface ExperienceData {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  description?: string;
  current?: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export type SocialPlatform =
  | "x"
  | "youtube"
  | "leetcode"
  | "codepen"
  | "instagram"
  | "website"
  | "custom";

export interface ExtraSocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface PortfolioStats {
  views: number;
  projectClicks: number;
  resumeClicks: number;
  lastViewedAt?: string;
}

export interface EditableContent {
  profile: ProfileData;
  projects: ProjectData[];
  certificates: CertificateData[];
  skills: SkillGroupData[];
  experience?: ExperienceData[];
  avatarUrl?: string;
  extraSocials?: ExtraSocialLink[];
}

export interface PortfolioDocument {
  ownerId: string;
  username: string;
  published: boolean;
  theme: ThemeConfig;
  content: EditableContent;
  createdAt: string;
  updatedAt: string;
}

export type DashboardView =
  | "overview"
  | "projects"
  | "experience"
  | "certificates"
  | "skills"
  | "messages"
  | "profile"
  | "theme"
  | "settings";

export interface ThemePreset {
  id: ThemeId;
  name: string;
  category: "Developer" | "Editorial" | "Modern" | "Creative" | "Minimal";
  mode: "dark" | "light";
  description: string;
  defaultAccent: string;
  accentSwatches: string[];
  previewBg: string;
  previewSurface: string;
  previewInk: string;
  previewMuted: string;
  defaults: {
    heroLayout: HeroLayout;
    cardStyle: CardStyle;
    radius: CornerRadius;
    bgPattern: BgPattern;
    fontPair: FontPair;
  };
}

export interface ExportEnvelope {
  version: 2;
  exportedAt: string;
  theme?: ThemeConfig;
  username?: string;
  content?: EditableContent;
  // Also supports flat EditableContent JSON directly exported from the original Portfolio Admin Studio
  profile?: ProfileData;
  projects?: Omit<ProjectData, "id">[];
  certificates?: Omit<CertificateData, "id">[];
  skills?: Omit<SkillGroupData, "id">[];
}
