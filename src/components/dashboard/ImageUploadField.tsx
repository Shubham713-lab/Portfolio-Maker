import React, { useRef, useState } from "react";
import { Image as ImageIcon, Loader2, Trash2, UploadCloud } from "lucide-react";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "../../lib/mediaUpload";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  placeholder?: string;
  aspect?: "square" | "wide";
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  folder = "portfolio-studio",
  placeholder = "https://... or upload an image",
  aspect = "wide",
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const res = await uploadImageToCloudinary(file, folder);
      onChange(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-medium text-ink">{label}</label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-[11px] text-ink-muted hover:text-rose-300"
          >
            <Trash2 className="h-3 w-3" />
            <span>Remove</span>
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start">
        {/* Preview Thumbnail */}
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-bg ${
            aspect === "square" ? "h-16 w-16" : "h-16 w-28"
          }`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-5 w-5 text-ink-muted/50" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => {
                setError(null);
                onChange(e.target.value);
              }}
              placeholder={placeholder}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-bg px-3 py-2 text-xs text-ink placeholder:text-ink-muted/60 focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-accent/35 bg-accent/10 px-3 py-2 text-xs font-medium text-accent transition hover:bg-accent/20 disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UploadCloud className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? "Uploading…" : "Upload"}</span>
            </button>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              handleFile(f);
            }}
          />

          {!isCloudinaryConfigured && (
            <p className="text-[10px] leading-relaxed text-ink-muted">
              Tip: paste any HTTPS image URL, or add{" "}
              <code className="font-mono text-ink">VITE_CLOUDINARY_CLOUD_NAME</code>{" "}
              &{" "}
              <code className="font-mono text-ink">
                VITE_CLOUDINARY_UPLOAD_PRESET
              </code>{" "}
              in <code className="font-mono text-ink">.env</code> to enable direct uploads.
            </p>
          )}

          {error && <p className="text-[11px] text-rose-300">{error}</p>}
        </div>
      </div>
    </div>
  );
};
