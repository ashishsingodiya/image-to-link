import type { TRPCRouterRecord } from "@trpc/server";

import { imageService } from "@imglink/services";

import { publicProcedure } from "../../trpc";
import { imageByPublicIdInputSchema, publicImageOutputSchema } from "./schemas";

export const imageRouter = {
  byPublicId: publicProcedure
    .input(imageByPublicIdInputSchema)
    .output(publicImageOutputSchema)
    .query(({ input }) => {
      const { publicId } = input;
      return imageService.getPublicImage({ publicId });
    }),
} satisfies TRPCRouterRecord;
