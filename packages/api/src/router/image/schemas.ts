import { z } from "zod";

import { isPublicId } from "@imglink/shared";

export const imageByPublicIdInputSchema = z.object({
  publicId: z.string().refine(isPublicId, "Invalid image ID"),
});

export const publicImageOutputSchema = z.object({
  publicId: z.string(),
  imageUrl: z.url(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  width: z.number().nullable(),
  height: z.number().nullable(),
  expiresAt: z.date().nullable(),
  createdAt: z.date(),
});
