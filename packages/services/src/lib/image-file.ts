import { IMAGE_EXTENSIONS, type ImageType } from "@imglink/shared";
import { getPublicUrl } from "@imglink/storage";

/** For example `k7Fp2xQm9T.png`. */
export function getImageFileName(publicId: string, mimeType: ImageType) {
  return `${publicId}.${IMAGE_EXTENSIONS[mimeType]}`;
}

export function getImageUrl(publicId: string, mimeType: ImageType) {
  return getPublicUrl(getImageFileName(publicId, mimeType));
}
