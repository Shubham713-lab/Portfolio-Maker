import React from "react";
import { Plus, Trash2 } from "lucide-react";
import type {
  ExtraSocialLink,
  ProfileData,
  SocialPlatform,
} from "../../types/portfolio";
import { isValidEmailOrEmpty } from "../../lib/validation";
import { makeId } from "../../lib/defaults";
import { ImageUploadField } from "./ImageUploadField";

interface ProfileViewProps {
  profile: ProfileData;
  avatarUrl: string;
  extraSocials: ExtraSocialLink[];
  onChange: (next: ProfileData) => void;
  onAvatarChange: (url: string) => void;
  onExtraSocialsChange: (next: ExtraSocialLink[]) => void;
}

const PLATFORM_OPTIONS: Array<{ id: SocialPlatform; label: string }> = [
  { id: "x", label: "X / Twitter" },
  { id: "youtube", label: "YouTube" },
  { id: "leetcode", label: "LeetCode" },
  { id: "codepen", label: "CodePen" },
  { id: "instagram", label: "Instagram" },
  { id: "website", label: "Website / Blog" },
  { id: "custom", label: "Custom Link" },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  avatarUrl,
  extraSocials,
  onChange,
  onAvatarChange,
  onExtraSocialsChange,
}) => {
  const update = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) =>
    onChange({ ...profile, [key]: value });

  const addExtraSocial = () => {
    if (extraSocials.length >= 10) return;
    onExtraSocialsChange([
      ...extraSocials,
      { id: makeId("soc"), platform: "x", label: "X / Twitter", url: "" },
    ]);
  };

  const updateExtraSocial = (id: string, patch: Partial<ExtraSocialLink>) => {
    onExtraSocialsChange(
      extraSocials.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  };

  const removeExtraSocial = (id: string) => {
    onExtraSocialsChange(extraSocials.filter((s) => s.id !== id));
  };

  const updateParagraph = (index: number, value: string) => {
    const next = [...profile.aboutParagraphs];
    next[index] = value;
    update("aboutParagraphs", next);
  };

  const addParagraph = () => {
    update("aboutParagraphs", [...profile.aboutParagraphs, ""]);
  };

  const removeParagraph = (index: number) => {
    update(
      "aboutParagraphs",
      profile.aboutParagraphs.filter((_, i) => i !== index)
    );
  };

  return (
    <section className="space-y-6 text-xs">
      {/* Identity */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <h2 className="font-display text-base font-semibold text-ink">
          Identity & Hero
        </h2>
        <div className="mt-4 border-b border-white/8 pb-5">
          <ImageUploadField
            label="Profile Photo / Avatar (optional)"
            value={avatarUrl}
            aspect="square"
            folder="portfolio-studio/avatars"
            placeholder="https://... (falls back to your monogram)"
            onChange={onAvatarChange}
          />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-6">
          <div className="sm:col-span-3">
            <label className="mb-1 block font-medium text-ink">Full Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div className="sm:col-span-1">
            <label className="mb-1 block font-medium text-ink">Monogram</label>
            <input
              type="text"
              maxLength={3}
              value={profile.shortMark}
              onChange={(e) =>
                update("shortMark", e.target.value.toUpperCase())
              }
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-center font-mono text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-medium text-ink">
              Status Badge
            </label>
            <input
              type="text"
              value={profile.status}
              onChange={(e) => update("status", e.target.value)}
              placeholder="Open to opportunities"
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="mb-1 block font-medium text-ink">Role</label>
            <input
              type="text"
              value={profile.role}
              onChange={(e) => update("role", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="mb-1 block font-medium text-ink">Headline</label>
            <input
              type="text"
              value={profile.headline}
              onChange={(e) => update("headline", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div className="sm:col-span-6">
            <label className="mb-1 block font-medium text-ink">Short Bio</label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => update("bio", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* About Paragraphs */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-ink">
            About Paragraphs
          </h2>
          <button
            type="button"
            onClick={addParagraph}
            className="inline-flex items-center gap-1 rounded-xl border border-accent/35 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent/20"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Paragraph</span>
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {profile.aboutParagraphs.map((para, i) => (
            <div key={i} className="flex items-start gap-2">
              <textarea
                rows={2}
                value={para}
                onChange={(e) => updateParagraph(i, e.target.value)}
                className="flex-1 rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => removeParagraph(i)}
                aria-label="Remove paragraph"
                className="rounded-lg border border-white/10 p-2 text-ink-muted hover:border-rose-400/40 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Education */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <h2 className="font-display text-base font-semibold text-ink">
          Education
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block font-medium text-ink">Degree</label>
            <input
              type="text"
              value={profile.education.degree}
              onChange={(e) =>
                update("education", {
                  ...profile.education,
                  degree: e.target.value,
                })
              }
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-ink">
              Specialization
            </label>
            <input
              type="text"
              value={profile.education.specialization}
              onChange={(e) =>
                update("education", {
                  ...profile.education,
                  specialization: e.target.value,
                })
              }
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-ink">
              Institution
            </label>
            <input
              type="text"
              value={profile.education.institution}
              onChange={(e) =>
                update("education", {
                  ...profile.education,
                  institution: e.target.value,
                })
              }
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Contact & Socials */}
      <div className="rounded-2xl border border-white/8 bg-surface p-5">
        <h2 className="font-display text-base font-semibold text-ink">
          Contact & Social Links
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-ink">
              Public Email
            </label>
            <input
              type="text"
              value={profile.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="you@example.com"
              className={`w-full rounded-xl border bg-bg px-3.5 py-2 text-ink focus:outline-none ${
                isValidEmailOrEmpty(profile.email)
                  ? "border-white/10 focus:border-accent"
                  : "border-rose-400/60 focus:border-rose-400"
              }`}
            />
            {!isValidEmailOrEmpty(profile.email) && (
              <p className="mt-1 text-[11px] text-rose-300">
                Please enter a valid email address or leave this field empty.
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block font-medium text-ink">
              Resume URL (optional)
            </label>
            <input
              type="text"
              value={profile.resumeUrl}
              onChange={(e) => update("resumeUrl", e.target.value)}
              placeholder="drive.google.com/... (auto-adds https://)"
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-ink">
              GitHub URL
            </label>
            <input
              type="text"
              value={profile.socials.github}
              onChange={(e) =>
                update("socials", { ...profile.socials, github: e.target.value })
              }
              placeholder="github.com/yourusername"
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-ink">
              GitHub Display Label
            </label>
            <input
              type="text"
              value={profile.socials.githubLabel}
              onChange={(e) =>
                update("socials", {
                  ...profile.socials,
                  githubLabel: e.target.value,
                })
              }
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-ink">
              LinkedIn URL
            </label>
            <input
              type="text"
              value={profile.socials.linkedin}
              onChange={(e) =>
                update("socials", {
                  ...profile.socials,
                  linkedin: e.target.value,
                })
              }
              placeholder="linkedin.com/in/yourusername"
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-ink">
              LinkedIn Display Label
            </label>
            <input
              type="text"
              value={profile.socials.linkedinLabel}
              onChange={(e) =>
                update("socials", {
                  ...profile.socials,
                  linkedinLabel: e.target.value,
                })
              }
              className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2 text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {/* Extra Social Links */}
        <div className="mt-6 border-t border-white/8 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-ink">
                Extra Social Links ({extraSocials.length}/10)
              </h3>
              <p className="text-[11px] text-ink-muted">
                Add X/Twitter, YouTube, LeetCode, CodePen, blog, or custom links.
              </p>
            </div>
            <button
              type="button"
              onClick={addExtraSocial}
              disabled={extraSocials.length >= 10}
              className="inline-flex items-center gap-1 rounded-xl border border-accent/35 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent/20 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Link</span>
            </button>
          </div>

          {extraSocials.length > 0 && (
            <div className="mt-4 space-y-2.5">
              {extraSocials.map((s) => (
                <div
                  key={s.id}
                  className="grid gap-2 rounded-xl border border-white/8 bg-bg/60 p-3 sm:grid-cols-12"
                >
                  <select
                    value={s.platform}
                    onChange={(e) => {
                      const plat = e.target.value as SocialPlatform;
                      const match = PLATFORM_OPTIONS.find((o) => o.id === plat);
                      updateExtraSocial(s.id, {
                        platform: plat,
                        label: s.label || match?.label || "Link",
                      });
                    }}
                    className="rounded-lg border border-white/10 bg-surface px-2.5 py-1.5 text-ink focus:border-accent focus:outline-none sm:col-span-3"
                  >
                    {PLATFORM_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={s.label}
                    onChange={(e) =>
                      updateExtraSocial(s.id, { label: e.target.value })
                    }
                    placeholder="Display label"
                    className="rounded-lg border border-white/10 bg-surface px-3 py-1.5 text-ink focus:border-accent focus:outline-none sm:col-span-3"
                  />
                  <input
                    type="text"
                    value={s.url}
                    onChange={(e) =>
                      updateExtraSocial(s.id, { url: e.target.value })
                    }
                    placeholder="x.com/yourusername"
                    className="rounded-lg border border-white/10 bg-surface px-3 py-1.5 text-ink focus:border-accent focus:outline-none sm:col-span-5"
                  />
                  <button
                    type="button"
                    onClick={() => removeExtraSocial(s.id)}
                    aria-label="Remove social link"
                    className="inline-flex items-center justify-center rounded-lg border border-white/10 p-1.5 text-ink-muted hover:border-rose-400/40 hover:text-rose-300 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
