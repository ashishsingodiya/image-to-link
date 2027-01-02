import type { ImageType } from "@imglink/shared";

export const IMAGE_START_BYTES = 32;

/** Every image format starts with its own fixed bytes, whatever its filename. */
export function detectImageType(bytes: Uint8Array): ImageType | null {
  const hex = Buffer.from(bytes).toString("hex");
  const text = Buffer.from(bytes).toString("latin1");

  if (hex.startsWith("ffd8ff")) return "image/jpeg";
  if (hex.startsWith("89504e470d0a1a0a")) return "image/png";
  if (text.startsWith("GIF87a") || text.startsWith("GIF89a")) {
    return "image/gif";
  }
  if (text.startsWith("RIFF") && text.slice(8, 12) === "WEBP") {
    return "image/webp";
  }
  if (text.slice(4, 8) === "ftyp" && text.slice(8).includes("avif")) {
    return "image/avif";
  }
  return null;
}
