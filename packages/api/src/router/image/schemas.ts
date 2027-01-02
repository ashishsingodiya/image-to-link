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

export const listMyImagesInputSchema = z.object({
  cursor: z.uuid().optional(),
  limit: z.number().int().min(1).max(100).default(20),
});

export const listMyImagesOutputSchema = z.object({
  items: z.array(
    z.object({
      publicId: z.string(),
      imageUrl: z.url(),
      mimeType: z.string(),
      sizeBytes: z.number(),
      createdAt: z.date(),
    }),
  ),
  nextCursor: z.uuid().nullable(),
});

export const deleteImageInputSchema = z.object({
  publicId: z.string().refine(isPublicId, "Invalid image ID"),
});

export const deleteImageOutputSchema = z.object({
  publicId: z.string(),
});
