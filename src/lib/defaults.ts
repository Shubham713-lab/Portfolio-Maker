import type {
  EditableContent,
  PortfolioDocument,
  ThemePreset,
} from "../types/portfolio";

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "obsidian-emerald",
    name: "Obsidian Emerald",
    category: "Developer",
    mode: "dark",
    description: "Dark developer aesthetic with dot-grid depth and crisp emerald highlights.",
    defaultAccent: "#00f59b",
    accentSwatches: ["#00f59b", "#38bdf8", "#a78bfa", "#fbbf24", "#fb7185"],
    previewBg: "#090d11",
    previewSurface: "#0f151c",
    previewInk: "#f3f7fa",
    previewMuted: "#8b9cb0",
    defaults: {
      heroLayout: "left",
      cardStyle: "solid",
      radius: "rounded",
      bgPattern: "dots",
      fontPair: "space-inter",
    },
  },
  {
    id: "minimal-light",
    name: "Minimal Light",
    category: "Minimal",
    mode: "light",
    description: "Clean airy paper layout with centered typography and generous whitespace.",
    defaultAccent: "#0f766e",
    accentSwatches: ["#0f766e", "#1d4ed8", "#111827", "#b45309", "#be123c"],
    previewBg: "#f8fafc",
    previewSurface: "#ffffff",
    previewInk: "#0f172a",
    previewMuted: "#64748b",
    defaults: {
      heroLayout: "centered",
      cardStyle: "solid",
      radius: "rounded",
      bgPattern: "plain",
      fontPair: "jakarta",
    },
  },
  {
    id: "indigo-glass",
    name: "Indigo Glass",
    category: "Modern",
    mode: "dark",
    description: "Midnight gradient with translucent glass cards and soft ambient glow.",
    defaultAccent: "#818cf8",
    accentSwatches: ["#818cf8", "#22d3ee", "#c084fc", "#34d399", "#f472b6"],
    previewBg: "#0b0e1e",
    previewSurface: "#151a33",
    previewInk: "#eef2ff",
    previewMuted: "#94a3b8",
    defaults: {
      heroLayout: "centered",
      cardStyle: "glass",
      radius: "rounded",
      bgPattern: "glow",
      fontPair: "jakarta",
    },
  },
  {
    id: "bento-studio",
    name: "Bento Studio",
    category: "Modern",
    mode: "dark",
    description: "Modular carbon bento hero showcasing role, stats, and socials as sleek tiles.",
    defaultAccent: "#38bdf8",
    accentSwatches: ["#38bdf8", "#a3e635", "#f59e0b", "#c084fc", "#fb7185"],
    previewBg: "#0a0a0d",
    previewSurface: "#131318",
    previewInk: "#f4f4f5",
    previewMuted: "#a1a1aa",
    defaults: {
      heroLayout: "bento",
      cardStyle: "solid",
      radius: "rounded",
      bgPattern: "grid",
      fontPair: "jakarta",
    },
  },
  {
    id: "mono-terminal",
    name: "Mono Terminal",
    category: "Developer",
    mode: "dark",
    description: "Pitch-black hacker aesthetic with monospace type, sharp corners, and command prompts.",
    defaultAccent: "#22c55e",
    accentSwatches: ["#22c55e", "#06b6d4", "#facc15", "#f97316", "#e879f9"],
    previewBg: "#050705",
    previewSurface: "#0b100b",
    previewInk: "#e5f5e5",
    previewMuted: "#739273",
    defaults: {
      heroLayout: "left",
      cardStyle: "outline",
      radius: "sharp",
      bgPattern: "grid",
      fontPair: "mono",
    },
  },
  {
    id: "sunset-copper",
    name: "Sunset Copper",
    category: "Creative",
    mode: "dark",
    description: "Warm espresso dark theme with serif headlines and glowing copper accents.",
    defaultAccent: "#fb923c",
    accentSwatches: ["#fb923c", "#f59e0b", "#fb7185", "#eab308", "#a3e635"],
    previewBg: "#120e0b",
    previewSurface: "#1c1612",
    previewInk: "#fdf4ed",
    previewMuted: "#b39f90",
    defaults: {
      heroLayout: "left",
      cardStyle: "solid",
      radius: "soft",
      bgPattern: "glow",
      fontPair: "serif-inter",
    },
  },
  {
    id: "forest-sage",
    name: "Forest Sage",
    category: "Editorial",
    mode: "light",
    description: "Calm linen paper canvas paired with serif headings and botanical sage green.",
    defaultAccent: "#1f6f54",
    accentSwatches: ["#1f6f54", "#3f6212", "#7c2d12", "#1e3a8a", "#44403c"],
    previewBg: "#f4f6f1",
    previewSurface: "#fcfdf9",
    previewInk: "#1b2620",
    previewMuted: "#5e6d64",
    defaults: {
      heroLayout: "centered",
      cardStyle: "outline",
      radius: "soft",
      bgPattern: "plain",
      fontPair: "serif-inter",
    },
  },
  {
    id: "swiss-editorial",
    name: "Swiss Editorial",
    category: "Editorial",
    mode: "light",
    description: "High-contrast magazine aesthetic with crisp black borders, sharp geometry, and bold red.",
    defaultAccent: "#e11d48",
    accentSwatches: ["#e11d48", "#0a0a0a", "#2563eb", "#ea580c", "#16a34a"],
    previewBg: "#ffffff",
    previewSurface: "#fafafa",
    previewInk: "#0a0a0a",
    previewMuted: "#525252",
    defaults: {
      heroLayout: "bento",
      cardStyle: "brutalist",
      radius: "sharp",
      bgPattern: "grid",
      fontPair: "space-inter",
    },
  },
  {
    id: "nordic-slate",
    name: "Nordic Slate",
    category: "Minimal",
    mode: "light",
    description: "Sticky split-sidebar resume layout with cool slate surfaces and crisp royal blue.",
    defaultAccent: "#2563eb",
    accentSwatches: ["#2563eb", "#0f766e", "#334155", "#7c3aed", "#dc2626"],
    previewBg: "#f1f5f9",
    previewSurface: "#ffffff",
    previewInk: "#0f172a",
    previewMuted: "#64748b",
    defaults: {
      heroLayout: "sidebar",
      cardStyle: "solid",
      radius: "soft",
      bgPattern: "plain",
      fontPair: "jakarta",
    },
  },
  {
    id: "tokyo-night",
    name: "Tokyo Night",
    category: "Modern",
    mode: "dark",
    description: "Split showcase layout highlighting your featured build beside your intro in midnight neon.",
    defaultAccent: "#f472b6",
    accentSwatches: ["#f472b6", "#38bdf8", "#a78bfa", "#34d399", "#fbbf24"],
    previewBg: "#0d111d",
    previewSurface: "#161c2e",
    previewInk: "#f1f5f9",
    previewMuted: "#94a3b8",
    defaults: {
      heroLayout: "showcase",
      cardStyle: "glass",
      radius: "rounded",
      bgPattern: "glow",
      fontPair: "space-inter",
    },
  },
  {
    id: "broadsheet-press",
    name: "Broadsheet Press",
    category: "Editorial",
    mode: "light",
    description: "Classic newspaper masthead layout with double rules, newsprint ivory, and sharp serif type.",
    defaultAccent: "#991b1b",
    accentSwatches: ["#991b1b", "#1a1714", "#1e3a5f", "#14532d", "#7c2d12"],
    previewBg: "#f6f1e7",
    previewSurface: "#fbf8f1",
    previewInk: "#1a1714",
    previewMuted: "#5c5346",
    defaults: {
      heroLayout: "newspaper",
      cardStyle: "outline",
      radius: "sharp",
      bgPattern: "plain",
      fontPair: "serif-inter",
    },
  },
  {
    id: "retro-amber",
    name: "Retro Amber",
    category: "Developer",
    mode: "dark",
    description: "Split sidebar workstation inspired by vintage CRT amber monitors and sharp brutalist frames.",
    defaultAccent: "#f59e0b",
    accentSwatches: ["#f59e0b", "#22c55e", "#38bdf8", "#fb7185", "#e879f9"],
    previewBg: "#14110b",
    previewSurface: "#1c170f",
    previewInk: "#fef3c7",
    previewMuted: "#a89874",
    defaults: {
      heroLayout: "sidebar",
      cardStyle: "brutalist",
      radius: "sharp",
      bgPattern: "grid",
      fontPair: "mono",
    },
  },
];

export const makeId = (prefix = "item"): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
};

export const buildInitials = (name: string): string => {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "PM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const slugifyUsername = (raw: string): string =>
  raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);

export const createStarterContent = (
  name = "Alex Rivera",
  email = "alex@example.com"
): EditableContent => ({
  profile: {
    name,
    shortMark: buildInitials(name),
    role: "Full-Stack Developer & AI Builder",
    status: "Open to internships & collaborations",
    headline: "Building fast, thoughtful web apps powered by modern AI.",
    bio: "I'm a developer focused on turning ideas into clean, reliable, and user-friendly web applications—from responsive interfaces to REST APIs and LLM-powered features.",
    aboutParagraphs: [
      "My work sits at the intersection of modern frontend engineering and practical AI. I enjoy taking a rough concept all the way to a deployed product with simple, maintainable code.",
      "Outside of shipping products, I love exploring developer tools, open-source ecosystems, and crisp UI systems.",
    ],
    education: {
      degree: "B.Tech in Computer Science",
      specialization: "AI & Web Engineering",
      institution: "Your University",
    },
    email,
    resumeUrl: "",
    socials: {
      github: "https://github.com/yourusername",
      githubLabel: "github.com/yourusername",
      linkedin: "https://linkedin.com/in/yourusername",
      linkedinLabel: "linkedin.com/in/yourusername",
    },
  },
  projects: [
    {
      id: makeId("proj"),
      title: "Leafify",
      tagline: "AI Plant Identifier",
      description:
        "Upload or snap a photo of any plant to identify species and explore practical care insights using a Python API and Gemini.",
      image: "",
      imageAlt: "Leafify interface preview",
      imageFit: "cover",
      imageBg: "#122620",
      tags: ["React", "Flask", "Gemini API", "Tailwind CSS"],
      liveUrl: "https://example.com",
      repoUrl: "https://github.com/yourusername/leafify",
      featured: true,
      year: "2026",
    },
    {
      id: makeId("proj"),
      title: "DevPulse",
      tagline: "Release Notes Dashboard",
      description:
        "A lightweight changelog and metrics workspace that helps indie makers track shipping streaks and publish clean product updates.",
      image: "",
      imageAlt: "DevPulse dashboard preview",
      imageFit: "cover",
      imageBg: "#141b29",
      tags: ["TypeScript", "Vite", "Firebase"],
      liveUrl: "https://example.com",
      repoUrl: "https://github.com/yourusername/devpulse",
      featured: true,
      year: "2025",
    },
  ],
  certificates: [
    {
      id: makeId("cert"),
      title: "Full-Stack Web Engineering Certificate",
      issuer: "Coursera / Meta",
      type: "certificate",
      year: "2025",
      description: "Covered React, REST APIs, databases, and responsive design principles.",
      credentialUrl: "https://example.com/credential",
    },
    {
      id: makeId("ach"),
      title: "National Hackathon Finalist",
      issuer: "BuildFest",
      type: "achievement",
      year: "2026",
      description: "Built an AI-assisted accessibility checker in 24 hours with a team of 3.",
      credentialUrl: "",
    },
  ],
  skills: [
    {
      id: makeId("skill"),
      category: "Frontend",
      summary: "Responsive, accessible interfaces",
      items: ["HTML", "CSS", "Tailwind CSS", "TypeScript", "React"],
    },
    {
      id: makeId("skill"),
      category: "Backend & Data",
      summary: "APIs, server logic, and storage",
      items: ["Node.js", "Python", "Flask", "Firestore"],
    },
    {
      id: makeId("skill"),
      category: "AI & Integrations",
      summary: "Practical LLM-powered features",
      items: ["Gemini API", "REST APIs", "Cloudinary"],
    },
    {
      id: makeId("skill"),
      category: "Tools & Deployment",
      summary: "Version control and hosting",
      items: ["Git", "GitHub", "Firebase", "Netlify", "Vercel"],
    },
  ],
  experience: [
    {
      id: makeId("exp"),
      role: "Software Engineering Intern",
      company: "Acme Labs",
      period: "2025 – Present",
      location: "Remote",
      description:
        "Built responsive React dashboards and REST endpoints while collaborating on CI/CD workflows and code reviews.",
      current: true,
    },
  ],
});

export const createBlankContent = (
  name = "Your Name",
  email = ""
): EditableContent => ({
  profile: {
    name,
    shortMark: buildInitials(name),
    role: "",
    status: "Open to opportunities",
    headline: "",
    bio: "",
    aboutParagraphs: [],
    education: {
      degree: "",
      specialization: "",
      institution: "",
    },
    email,
    resumeUrl: "",
    socials: {
      github: "",
      githubLabel: "",
      linkedin: "",
      linkedinLabel: "",
    },
  },
  projects: [],
  certificates: [],
  skills: [],
  experience: [],
});

export const createDefaultPortfolio = (
  ownerId: string,
  username: string,
  name: string,
  email: string
): PortfolioDocument => {
  const now = new Date().toISOString();
  return {
    ownerId,
    username,
    published: true,
    theme: {
      id: "obsidian-emerald",
      accentColor: "#00f59b",
    },
    content: createStarterContent(name, email),
    createdAt: now,
    updatedAt: now,
  };
};

export const DEMO_USER_ID = "demo_local_user";
export const DEMO_USERNAME = "alex-rivera";
