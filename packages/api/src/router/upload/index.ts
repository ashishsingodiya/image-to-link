import type { TRPCRouterRecord } from "@trpc/server";

import { uploadService } from "@imglink/services";

import { publicProcedure } from "../../trpc";
import {
  completeUploadInputSchema,
  completeUploadOutputSchema,
  createUploadInputSchema,
  createUploadOutputSchema,
} from "./schemas";

// Public, because guests can upload too.
export const uploadRouter = {
  create: publicProcedure
    .input(createUploadInputSchema)
    .output(createUploadOutputSchema)
    .mutation(({ input, ctx }) => {
      const { mimeType, sizeBytes } = input;
      return uploadService.createUpload({
        mimeType,
        sizeBytes,
        userId: ctx.session?.user.id ?? null,
      });
    }),

  complete: publicProcedure
    .input(completeUploadInputSchema)
    .output(completeUploadOutputSchema)
    .mutation(({ input, ctx }) => {
      const { publicId } = input;
      return uploadService.completeUpload({
        publicId,
        userId: ctx.session?.user.id ?? null,
      });
    }),
} satisfies TRPCRouterRecord;
