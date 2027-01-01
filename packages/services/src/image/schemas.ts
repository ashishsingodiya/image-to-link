import { z } from "zod";

import { isPublicId } from "@imglink/shared";

export const getPublicImageInputSchema = z.object({
  publicId: z.string().refine(isPublicId, "Invalid image ID"),
});
export type GetPublicImageInput = z.input<typeof getPublicImageInputSchema>;
