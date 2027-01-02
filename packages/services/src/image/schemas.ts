import { z } from "zod";

import { isPublicId } from "@imglink/shared";

export const getPublicImageInputSchema = z.object({
  publicId: z.string().refine(isPublicId, "Invalid image ID"),
});
export type GetPublicImageInput = z.input<typeof getPublicImageInputSchema>;

export const getUserImagesInputSchema = z.object({
  userId: z.string().min(1),
  cursor: z.uuid().optional(),
  limit: z.number().int().min(1).max(100).default(20),
});
export type GetUserImagesInput = z.input<typeof getUserImagesInputSchema>;

export const deleteUserImageInputSchema = z.object({
  userId: z.string().min(1),
  publicId: z.string().refine(isPublicId, "Invalid image ID"),
});
export type DeleteUserImageInput = z.input<typeof deleteUserImageInputSchema>;
