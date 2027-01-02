import { z } from "zod";

import { IMAGE_TYPES, isPublicId, MAX_IMAGE_BYTES } from "@imglink/shared";

export const createUploadInputSchema = z.object({
  mimeType: z.enum(IMAGE_TYPES),
  sizeBytes: z.number().int().positive().max(MAX_IMAGE_BYTES),
});

export const createUploadOutputSchema = z.object({
  publicId: z.string(),
  uploadUrl: z.url(),
  requiredHeaders: z.record(z.string(), z.string()),
});

export const completeUploadInputSchema = z.object({
  publicId: z.string().refine(isPublicId, "Invalid image ID"),
});

export const completeUploadOutputSchema = z.object({
  publicId: z.string(),
  imageUrl: z.url(),
});
