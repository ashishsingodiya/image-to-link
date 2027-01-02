import { and, eq, gt, isNull, or } from "@imglink/db";
import { db } from "@imglink/db/client";
import { image } from "@imglink/db/schema";

import { ServiceError } from "../errors";
import { getImageUrl } from "../lib/image-file";
import { getPublicImageInputSchema, type GetPublicImageInput } from "./schemas";

export async function getPublicImage(payload: GetPublicImageInput) {
  const { publicId } = await getPublicImageInputSchema.parseAsync(payload);

  const found = await db.query.image.findFirst({
    columns: {
      publicId: true,
      mimeType: true,
      sizeBytes: true,
      width: true,
      height: true,
      expiresAt: true,
      createdAt: true,
    },
    where: and(
      eq(image.publicId, publicId),
      eq(image.status, "ready"),
      or(isNull(image.expiresAt), gt(image.expiresAt, new Date())),
    ),
  });

  if (!found) {
    throw new ServiceError("NOT_FOUND", "Image not found or expired");
  }

  return { ...found, imageUrl: getImageUrl(publicId, found.mimeType) };
}
