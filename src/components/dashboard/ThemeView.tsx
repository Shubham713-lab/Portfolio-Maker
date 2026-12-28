import React, { useState } from "react";
import {
  Check,
  ExternalLink,
  Monitor,
  RotateCcw,
  Smartphone,
} from "lucide-react";
import type {
  BgPattern,
  CardStyle,
  CornerRadius,
  FontPair,
  HeroLayout,
  PortfolioDocument,
  ThemeConfig,
  ThemePreset,
} from "../../types/portfolio";
import { THEME_PRESETS } from "../../lib/defaults";
import { getContrastTextColor } from "../../lib/validation";
import { FONT_PAIR_OPTIONS } from "../../lib/themeStyles";
import { PortfolioRenderer } from "../PortfolioRenderer";

interface ThemeViewProps {
  theme: ThemeConfig;
  portfolio: PortfolioDocument;
  onChange: (next: ThemeConfig) => void;
}

const HERO_OPTIONS: Array<{ id: HeroLayout; label: string }> = [
  { id: "left", label: "Left Aligned" },
  { id: "centered", label: "Centered" },
  { id: "bento", label: "Bento Grid" },
  { id: "sidebar", label: "Split Sidebar" },
  { id: "newspaper", label: "Newspaper" },
  { id: "showcase", label: "Showcase Split" },
];

const CARD_OPTIONS: Array<{ id: CardStyle; label: string }> = [
  { id: "solid", label: "Solid" },
  { id: "glass", label: "Glass" },
  { id: "outline", label: "Outline" },
  { id: "brutalist", label: "Brutalist" },
];

const RADIUS_OPTIONS: Array<{ id: CornerRadius; label: string }> = [
  { id: "sharp", label: "Sharp" },
  { id: "soft", label: "Soft" },
  { id: "rounded", label: "Rounded" },
];

const PATTERN_OPTIONS: Array<{ id: BgPattern; label: string }> = [
  { id: "dots", label: "Dots" },
  { id: "grid", label: "Grid" },
  { id: "glow", label: "Glow" },
  { id: "plain", label: "Plain" },
];

function MiniTemplateMock({ preset }: { preset: ThemePreset }) {
  const isLight = preset.mode === "light";
  const isSharp = preset.defaults.radius === "sharp";
  const layout = preset.defaults.heroLayout;
  const isBento = layout === "bento";
  const isCentered = layout === "centered";
  const isSidebar = layout === "sidebar";
  const isNewspaper = layout === "newspaper";
  const isShowcase = layout === "showcase";
  const isBrutalist = preset.defaults.cardStyle === "brutalist";
  const borderCol = isBrutalist
    ? isLight
      ? "#0a0a0a"
      : preset.defaultAccent
    : isLight
      ? "rgba(15,23,42,0.12)"
      : "rgba(255,255,255,0.12)";
  const r = isSharp ? "0px" : preset.defaults.radius === "soft" ? "5px" : "9px";

  return (
    <div
      className="relative h-36 overflow-hidden p-3.5"
      style={{
        backgroundColor: preset.previewBg,
        backgroundImage:
          preset.defaults.bgPattern === "glow"
            ? `radial-gradient(circle at 80% 10%, ${preset.defaultAccent}35, transparent 55%)`
            : preset.defaults.bgPattern === "grid"
              ? isLight
                ? "linear-gradient(to right, rgba(15,23,42,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.06) 1px, transparent 1px)"
                : "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)"
              : preset.defaults.bgPattern === "dots"
                ? isLight
                  ? "radial-gradient(rgba(15,23,42,0.14) 1px, transparent 1px)"
                  : "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)"
                : undefined,
        backgroundSize:
          preset.defaults.bgPattern === "grid"
            ? "16px 16px"
            : preset.defaults.bgPattern === "dots"
              ? "10px 10px"
              : undefined,
      }}
    >
      {/* Top bar dots */}
      <div className="mb-2 flex items-center justify-between">
        <span
          className="h-1.5 w-8"
          style={{ backgroundColor: preset.defaultAccent, borderRadius: r }}
        />
        <span
          className="font-mono text-[8px] uppercase tracking-wider opacity-80"
          style={{ color: preset.previewMuted }}
        >
          {layout} · {preset.mode}
        </span>
      </div>

      {isSidebar ? (
        <div className="grid h-[84px] grid-cols-12 gap-1.5">
          <div
            className="col-span-4 flex flex-col justify-between p-2"
            style={{
              backgroundColor: preset.previewSurface,
              border: `${isBrutalist ? 1.5 : 1}px solid ${borderCol}`,
              borderRadius: r,
            }}
          >
            <div>
              <div className="h-4 w-4" style={{ backgroundColor: preset.defaultAccent, borderRadius: r }} />
              <div className="mt-1.5 h-1.5 w-10" style={{ backgroundColor: preset.previewInk, borderRadius: r }} />
              <div className="mt-1 h-1 w-8 opacity-55" style={{ backgroundColor: preset.previewMuted, borderRadius: r }} />
            </div>
            <div className="space-y-1">
              <div className="h-1 w-7 opacity-40" style={{ backgroundColor: preset.previewMuted }} />
              <div className="h-1 w-6 opacity-40" style={{ backgroundColor: preset.previewMuted }} />
            </div>
          </div>
          <div className="col-span-8 grid grid-rows-2 gap-1.5">
            <div
              className="p-2"
              style={{
                backgroundColor: preset.previewSurface,
                border: `${isBrutalist ? 1.5 : 1}px solid ${borderCol}`,
                borderRadius: r,
              }}
            >
              <div className="h-1.5 w-14" style={{ backgroundColor: preset.previewInk, borderRadius: r }} />
              <div className="mt-1 h-1 w-20 opacity-50" style={{ backgroundColor: preset.previewMuted, borderRadius: r }} />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div style={{ backgroundColor: preset.previewSurface, border: `1px solid ${borderCol}`, borderRadius: r }} />
              <div style={{ backgroundColor: `${preset.defaultAccent}22`, border: `1px solid ${borderCol}`, borderRadius: r }} />
            </div>
          </div>
        </div>
      ) : isNewspaper ? (
        <div className="flex h-[84px] flex-col justify-between">
          <div>
            <div className="border-t border-b py-1 text-center" style={{ borderColor: preset.previewInk }}>
              <p
                className="text-[11px] font-bold uppercase tracking-widest"
                style={{ color: preset.previewInk, fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                THE PORTFOLIO
              </p>
            </div>
            <div className="mt-2 grid grid-cols-12 gap-2">
              <div className="col-span-8 space-y-1.5">
                <div className="h-1.5 w-20" style={{ backgroundColor: preset.defaultAccent }} />
                <div className="h-1 w-full opacity-55" style={{ backgroundColor: preset.previewMuted }} />
                <div className="h-1 w-4/5 opacity-55" style={{ backgroundColor: preset.previewMuted }} />
              </div>
              <div className="col-span-4 space-y-1 border-l pl-2" style={{ borderColor: borderCol }}>
                <div className="h-1 w-8" style={{ backgroundColor: preset.previewInk }} />
                <div className="h-1 w-6 opacity-50" style={{ backgroundColor: preset.previewMuted }} />
              </div>
            </div>
          </div>
          <div className="h-0.5 w-full opacity-35" style={{ backgroundColor: preset.previewInk }} />
        </div>
      ) : isShowcase ? (
        <div className="grid h-[84px] grid-cols-12 items-center gap-2">
          <div className="col-span-6 space-y-1.5">
            <div className="h-2 w-16" style={{ backgroundColor: preset.previewInk, borderRadius: r }} />
            <div className="h-1.5 w-20 opacity-60" style={{ backgroundColor: preset.previewMuted, borderRadius: r }} />
            <div className="pt-2 flex gap-1">
              <div className="h-3.5 w-10" style={{ backgroundColor: preset.defaultAccent, borderRadius: r }} />
              <div className="h-3.5 w-8" style={{ border: `1px solid ${borderCol}`, borderRadius: r }} />
            </div>
          </div>
          <div
            className="col-span-6 flex h-full flex-col overflow-hidden"
            style={{
              backgroundColor: preset.previewSurface,
              border: `1px solid ${borderCol}`,
              borderRadius: r,
            }}
          >
            <div className="h-10 w-full" style={{ backgroundColor: `${preset.defaultAccent}35` }} />
            <div className="p-1.5 space-y-1">
              <div className="h-1.5 w-10" style={{ backgroundColor: preset.previewInk, borderRadius: r }} />
              <div className="h-1 w-14 opacity-50" style={{ backgroundColor: preset.previewMuted, borderRadius: r }} />
            </div>
          </div>
        </div>
      ) : isBento ? (
        <div className="grid h-[76px] grid-cols-12 gap-1.5">
          <div
            className="col-span-8 p-2"
            style={{
              backgroundColor: preset.previewSurface,
              border: `${isBrutalist ? 1.5 : 1}px solid ${borderCol}`,
              borderRadius: r,
              boxShadow: isBrutalist
                ? isLight
                  ? "2px 2px 0 #0a0a0a"
                  : `2px 2px 0 ${preset.defaultAccent}`
                : undefined,
            }}
          >
            <div className="h-2 w-16" style={{ backgroundColor: preset.previewInk, borderRadius: r }} />
            <div className="mt-1.5 h-1.5 w-20 opacity-60" style={{ backgroundColor: preset.previewMuted, borderRadius: r }} />
            <div className="mt-3 h-3 w-12" style={{ backgroundColor: preset.defaultAccent, borderRadius: r }} />
          </div>
          <div className="col-span-4 grid gap-1.5">
            <div
              style={{
                backgroundColor: preset.previewSurface,
                border: `${isBrutalist ? 1.5 : 1}px solid ${borderCol}`,
                borderRadius: r,
              }}
            />
            <div
              style={{
                backgroundColor: `${preset.defaultAccent}25`,
                border: `${isBrutalist ? 1.5 : 1}px solid ${borderCol}`,
                borderRadius: r,
              }}
            />
          </div>
        </div>
      ) : (
        <div
          className={`p-2.5 ${isCentered ? "flex flex-col items-center text-center" : ""}`}
          style={{
            backgroundColor:
              preset.defaults.cardStyle === "glass"
                ? "rgba(255,255,255,0.06)"
                : preset.defaults.cardStyle === "outline"
                  ? "transparent"
                  : preset.previewSurface,
            border: `1px solid ${borderCol}`,
            borderRadius: r,
          }}
        >
          <p
            className="text-xs font-bold"
            style={{
              color: preset.previewInk,
              fontFamily:
                preset.defaults.fontPair === "mono"
                  ? '"JetBrains Mono", monospace'
                  : preset.defaults.fontPair === "serif-inter"
                    ? '"Playfair Display", Georgia, serif'
                    : undefined,
            }}
          >
            {preset.id === "mono-terminal" ? ">_ Alex" : "Hi, I'm Alex."}
          </p>
          <div
            className="mt-1.5 h-1.5 w-28 opacity-65"
            style={{ backgroundColor: preset.previewMuted, borderRadius: r }}
          />
          <div className={`mt-3 flex gap-1.5 ${isCentered ? "justify-center" : ""}`}>
            <span
              className="h-3.5 w-12"
              style={{ backgroundColor: preset.defaultAccent, borderRadius: r }}
            />
            <span
              className="h-3.5 w-10"
              style={{ border: `1px solid ${borderCol}`, borderRadius: r }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export const ThemeView: React.FC<ThemeViewProps> = ({
  theme,
  portfolio,
  onChange,
}) => {
  const [modeFilter, setModeFilter] = useState<"all" | "dark" | "light">("all");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  const activePreset =
    THEME_PRESETS.find((t) => t.id === theme.id) ?? THEME_PRESETS[0];

  const heroLayout: HeroLayout = theme.heroLayout ?? activePreset.defaults.heroLayout;
  const cardStyle: CardStyle = theme.cardStyle ?? activePreset.defaults.cardStyle;
  const radius: CornerRadius = theme.radius ?? activePreset.defaults.radius;
  const bgPattern: BgPattern = theme.bgPattern ?? activePreset.defaults.bgPattern;
  const fontPair: FontPair = theme.fontPair ?? activePreset.defaults.fontPair;

  const filteredPresets = THEME_PRESETS.filter((p) =>
    modeFilter === "all" ? true : p.mode === modeFilter
  );

  const selectTemplate = (preset: ThemePreset) => {
    onChange({
      id: preset.id,
      accentColor: preset.defaultAccent,
      ...preset.defaults,
    });
  };

  const resetToTemplateDefaults = () => {
    selectTemplate(activePreset);
  };

  const previewPortfolio: PortfolioDocument = {
    ...portfolio,
    theme,
  };

  return (
    <section className="space-y-6">
      {/* Filter Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-surface p-4">
        <div>
          <h2 className="font-display text-sm font-semibold text-ink">
            Template Gallery ({THEME_PRESETS.length})
          </h2>
          <p className="text-xs text-ink-muted">
            Pick a template, then fine-tune colors, typography, layout, and card style below.
          </p>
        </div>
        <div className="flex rounded-xl border border-white/8 bg-bg p-0.5 text-xs">
          {(["all", "dark", "light"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setModeFilter(m)}
              className={`rounded-lg px-3 py-1 capitalize transition ${
                modeFilter === m
                  ? "bg-surface-elevated font-medium text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {m === "all"
                ? `All (${THEME_PRESETS.length})`
                : m === "dark"
                  ? `Dark (${THEME_PRESETS.filter((t) => t.mode === "dark").length})`
                  : `Light (${THEME_PRESETS.filter((t) => t.mode === "light").length})`}
            </button>
          ))}
        </div>
      </div>

      {/* 8 Template Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filteredPresets.map((preset) => {
          const selected = preset.id === theme.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectTemplate(preset)}
              className={`group overflow-hidden rounded-2xl border text-left transition ${
                selected
                  ? "border-accent bg-surface ring-1 ring-accent/45"
                  : "border-white/8 bg-surface hover:border-white/25"
              }`}
            >
              <div className="relative">
                <MiniTemplateMock preset={preset} />
                {selected && (
                  <span className="absolute top-2.5 right-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent text-bg shadow">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                )}
              </div>
              <div className="p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-display text-sm font-semibold text-ink">
                    {preset.name}
                  </p>
                  <span className="shrink-0 rounded-full bg-white/6 px-2 py-0.5 font-mono text-[9px] uppercase text-ink-muted">
                    {preset.category}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">
                  {preset.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Fine-tune Design Controls */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              Fine-tune Design
            </h2>
            <p className="text-xs text-ink-muted">
              Customizing <span className="text-ink">{activePreset.name}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={resetToTemplateDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-accent/40 hover:text-accent"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Template Defaults</span>
          </button>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          {/* Accent Color */}
          <div>
            <label className="mb-2 block text-xs font-medium text-ink">
              Accent Color
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              {activePreset.accentSwatches.map((hex) => {
                const active =
                  theme.accentColor.toLowerCase() === hex.toLowerCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChange({ ...theme, accentColor: hex })}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                      active
                        ? "scale-110 border-white"
                        : "border-white/15 hover:scale-105"
                    }`}
                    style={{ backgroundColor: hex }}
                    title={hex}
                    aria-label={`Select accent color ${hex}`}
                  >
                    {active && (
                      <Check
                        className="h-3.5 w-3.5 stroke-[3]"
                        style={{ color: getContrastTextColor(hex) }}
                      />
                    )}
                  </button>
                );
              })}

              <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-bg px-3 py-1.5">
                <input
                  type="color"
                  value={theme.accentColor}
                  onChange={(e) =>
                    onChange({ ...theme, accentColor: e.target.value })
                  }
                  className="h-5 w-6 cursor-pointer rounded bg-transparent"
                />
                <span className="font-mono text-xs text-ink">
                  {theme.accentColor}
                </span>
              </label>
            </div>
          </div>

          {/* Font Pairing */}
          <div>
            <label className="mb-2 block text-xs font-medium text-ink">
              Typography
            </label>
            <div className="grid grid-cols-2 gap-2">
              {FONT_PAIR_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onChange({ ...theme, fontPair: f.id })}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    fontPair === f.id
                      ? "border-accent bg-accent/10 text-ink"
                      : "border-white/10 bg-bg text-ink-muted hover:border-white/25 hover:text-ink"
                  }`}
                >
                  <p
                    className="truncate text-xs font-semibold"
                    style={{ fontFamily: f.display }}
                  >
                    {f.sample}
                  </p>
                  <p className="truncate text-[10px] opacity-75">{f.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Hero Layout */}
          <div>
            <label className="mb-2 block text-xs font-medium text-ink">
              Hero Layout
            </label>
            <div className="grid grid-cols-3 gap-2">
              {HERO_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ ...theme, heroLayout: opt.id })}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    heroLayout === opt.id
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-white/10 bg-bg text-ink-muted hover:border-white/25 hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Card Style */}
          <div>
            <label className="mb-2 block text-xs font-medium text-ink">
              Card Style
            </label>
            <div className="grid grid-cols-4 gap-2">
              {CARD_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ ...theme, cardStyle: opt.id })}
                  className={`rounded-xl border px-2 py-2 text-xs font-medium transition ${
                    cardStyle === opt.id
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-white/10 bg-bg text-ink-muted hover:border-white/25 hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Corner Radius */}
          <div>
            <label className="mb-2 block text-xs font-medium text-ink">
              Corner Radius
            </label>
            <div className="grid grid-cols-3 gap-2">
              {RADIUS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ ...theme, radius: opt.id })}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    radius === opt.id
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-white/10 bg-bg text-ink-muted hover:border-white/25 hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Background Pattern */}
          <div>
            <label className="mb-2 block text-xs font-medium text-ink">
              Background Pattern
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PATTERN_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ ...theme, bgPattern: opt.id })}
                  className={`rounded-xl border px-2 py-2 text-xs font-medium transition ${
                    bgPattern === opt.id
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-white/10 bg-bg text-ink-muted hover:border-white/25 hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Interactive Preview */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              Live Portfolio Preview
            </h2>
            <p className="text-xs text-ink-muted">
              Scroll inside to inspect your real content across sections.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-white/10 bg-bg p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPreviewDevice("desktop")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                  previewDevice === "desktop"
                    ? "bg-surface-elevated text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice("mobile")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                  previewDevice === "mobile"
                    ? "bg-surface-elevated text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Mobile</span>
              </button>
            </div>
            <a
              href="/preview"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-white/12 px-3 py-1.5 text-xs font-medium text-accent hover:border-accent/40"
            >
              <span>Full tab</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="flex justify-center rounded-2xl border border-white/10 bg-bg/70 p-2 sm:p-4">
          <div
            className={`max-h-[540px] overflow-y-auto rounded-xl border border-white/12 shadow-2xl transition-all duration-300 ${
              previewDevice === "mobile" ? "w-[375px]" : "w-full"
            }`}
          >
            <PortfolioRenderer portfolio={previewPortfolio} embedded />
          </div>
        </div>
      </div>
    </section>
  );
};
