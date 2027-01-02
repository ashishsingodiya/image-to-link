import type { TRPCRouterRecord } from "@trpc/server";

import { imageService } from "@imglink/services";

import { protectedProcedure, publicProcedure } from "../../trpc";
import {
  deleteImageInputSchema,
  deleteImageOutputSchema,
  imageByPublicIdInputSchema,
  listMyImagesInputSchema,
  listMyImagesOutputSchema,
  publicImageOutputSchema,
} from "./schemas";

export const imageRouter = {
  byPublicId: publicProcedure
    .input(imageByPublicIdInputSchema)
    .output(publicImageOutputSchema)
    .query(({ input }) => {
      const { publicId } = input;
      return imageService.getPublicImage({ publicId });
    }),

  listMine: protectedProcedure
    .input(listMyImagesInputSchema)
    .output(listMyImagesOutputSchema)
    .query(({ input, ctx }) => {
      const { cursor, limit } = input;
      return imageService.getUserImages({
        cursor,
        limit,
        userId: ctx.session.user.id,
      });
    }),

  delete: protectedProcedure
    .input(deleteImageInputSchema)
    .output(deleteImageOutputSchema)
    .mutation(({ input, ctx }) => {
      const { publicId } = input;
      return imageService.deleteUserImage({
        publicId,
        userId: ctx.session.user.id,
      });
    }),
} satisfies TRPCRouterRecord;
