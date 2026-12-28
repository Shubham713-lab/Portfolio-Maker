import type {
  BgPattern,
  CardStyle,
  CornerRadius,
  FontPair,
  HeroLayout,
  ThemeConfig,
  ThemePreset,
} from "../types/portfolio";
import { THEME_PRESETS } from "./defaults";
import { safeColor } from "./validation";

export interface ResolvedTheme {
  preset: ThemePreset;
  accent: string;
  isLight: boolean;
  isTerminal: boolean;
  isBrutalist: boolean;
  heroLayout: HeroLayout;
  cardStyle: CardStyle;
  radius: CornerRadius;
  bgPattern: BgPattern;
  fontPair: FontPair;
  displayFont: string;
  bodyFont: string;
  cardRadiusClass: string;
  btnRadiusClass: string;
  chipRadiusClass: string;
  bgColor: string;
  surfaceColor: string;
  elevatedColor: string;
  borderColor: string;
  inkColor: string;
  bodyColor: string;
  mutedColor: string;
  patternClass: string;
}

export const FONT_PAIR_OPTIONS: Array<{
  id: FontPair;
  label: string;
  sample: string;
  display: string;
  body: string;
}> = [
  {
    id: "space-inter",
    label: "Space Grotesk + Inter",
    sample: "Modern Tech",
    display: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
    body: '"Inter", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: "jakarta",
    label: "Plus Jakarta Sans",
    sample: "Clean SaaS",
    display: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    body: '"Inter", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: "serif-inter",
    label: "Playfair Display + Inter",
    sample: "Editorial Serif",
    display: '"Playfair Display", Georgia, serif',
    body: '"Inter", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: "mono",
    label: "JetBrains Mono",
    sample: "Terminal Code",
    display: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    body: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
];

export function resolveTheme(theme: ThemeConfig): ResolvedTheme {
  const preset =
    THEME_PRESETS.find((t) => t.id === theme.id) ?? THEME_PRESETS[0];
  const accent = safeColor(theme.accentColor, preset.defaultAccent);
  const isLight = preset.mode === "light";
  const heroLayout = theme.heroLayout ?? preset.defaults.heroLayout;
  const cardStyle = theme.cardStyle ?? preset.defaults.cardStyle;
  const radius = theme.radius ?? preset.defaults.radius;
  const bgPattern = theme.bgPattern ?? preset.defaults.bgPattern;
  const fontPair = theme.fontPair ?? preset.defaults.fontPair;

  const fontSpec =
    FONT_PAIR_OPTIONS.find((f) => f.id === fontPair) ?? FONT_PAIR_OPTIONS[0];

  const isTerminal = preset.id === "mono-terminal";
  const isBrutalist = cardStyle === "brutalist";

  const cardRadiusClass =
    radius === "sharp"
      ? "rounded-none"
      : radius === "soft"
        ? "rounded-lg"
        : "rounded-2xl";
  const btnRadiusClass =
    radius === "sharp"
      ? "rounded-none"
      : radius === "soft"
        ? "rounded-md"
        : "rounded-xl";
  const chipRadiusClass =
    radius === "sharp"
      ? "rounded-none"
      : radius === "soft"
        ? "rounded-sm"
        : "rounded-full";

  const patternClass =
    bgPattern === "dots"
      ? isLight
        ? "bg-dot-grid-light opacity-55"
        : "bg-dot-grid opacity-45"
      : bgPattern === "grid"
        ? isLight
          ? "bg-line-grid-light opacity-85"
          : "bg-line-grid opacity-75"
        : "";

  const borderColor = isBrutalist
    ? isLight
      ? "#0a0a0a"
      : accent
    : isLight
      ? "rgba(15, 23, 42, 0.11)"
      : isTerminal
        ? `${accent}38`
        : "rgba(255, 255, 255, 0.09)";

  const surfaceColor =
    cardStyle === "glass"
      ? isLight
        ? "rgba(255, 255, 255, 0.7)"
        : "rgba(255, 255, 255, 0.045)"
      : cardStyle === "outline"
        ? "transparent"
        : preset.previewSurface;

  const elevatedColor = isLight
    ? "rgba(15, 23, 42, 0.05)"
    : "rgba(255, 255, 255, 0.06)";

  return {
    preset,
    accent,
    isLight,
    isTerminal,
    isBrutalist,
    heroLayout,
    cardStyle,
    radius,
    bgPattern,
    fontPair,
    displayFont: fontSpec.display,
    bodyFont: fontSpec.body,
    cardRadiusClass,
    btnRadiusClass,
    chipRadiusClass,
    bgColor: preset.previewBg,
    surfaceColor,
    elevatedColor,
    borderColor,
    inkColor: preset.previewInk,
    bodyColor: isLight ? "#334155" : "#c9d4e0",
    mutedColor: preset.previewMuted,
    patternClass,
  };
}
