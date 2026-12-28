export interface UploadResult {
  url: string;
  publicId?: string;
}

const cloudName = (
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined
)?.trim();
const uploadPreset = (
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined
)?.trim();

export const isCloudinaryConfigured = Boolean(cloudName && uploadPreset);

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadImageToCloudinary(
  file: File,
  folder = "portfolio-studio"
): Promise<UploadResult> {
  if (!isCloudinaryConfigured || !cloudName || !uploadPreset) {
    throw new Error(
      "Cloudinary is not configured yet. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to .env, or paste an image URL."
    );
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file (PNG, JPG, WebP, or GIF).");
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      errText.includes("preset")
        ? "Invalid Cloudinary upload preset. Make sure it is set to Unsigned in Cloudinary."
        : "Image upload failed. Please try again or paste a direct URL."
    );
  }

  const data = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
  };
  if (!data.secure_url) {
    throw new Error("Upload succeeded but no image URL was returned.");
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
  };
}
