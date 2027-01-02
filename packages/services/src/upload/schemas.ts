import { z } from "zod";

import { IMAGE_TYPES, isPublicId, MAX_IMAGE_BYTES } from "@imglink/shared";

// Null for guests.
const userIdSchema = z.string().min(1).nullable();

export const createUploadInputSchema = z.object({
  userId: userIdSchema,
  mimeType: z.enum(IMAGE_TYPES),
  sizeBytes: z.number().int().positive().max(MAX_IMAGE_BYTES),
});
export type CreateUploadInput = z.input<typeof createUploadInputSchema>;

export const completeUploadInputSchema = z.object({
  userId: userIdSchema,
  publicId: z.string().refine(isPublicId, "Invalid image ID"),
});
export type CompleteUploadInput = z.input<typeof completeUploadInputSchema>;
