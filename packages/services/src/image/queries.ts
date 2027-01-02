import { and, desc, eq, gt, isNull, lt, or } from "@imglink/db";
import { db } from "@imglink/db/client";
import { image } from "@imglink/db/schema";

import { ServiceError } from "../errors";
import { getImageUrl } from "../lib/image-file";
import {
  getPublicImageInputSchema,
  getUserImagesInputSchema,
  type GetPublicImageInput,
  type GetUserImagesInput,
} from "./schemas";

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

/** The user's own images, newest first. */
export async function getUserImages(payload: GetUserImagesInput) {
  const { userId, cursor, limit } =
    await getUserImagesInputSchema.parseAsync(payload);

  // Ask for one extra row to find out if there is another page.
  const rows = await db.query.image.findMany({
    columns: {
      id: true,
      publicId: true,
      mimeType: true,
      sizeBytes: true,
      createdAt: true,
    },
    where: and(
      eq(image.userId, userId),
      eq(image.status, "ready"),
      cursor ? lt(image.id, cursor) : undefined,
    ),
    orderBy: desc(image.id),
    limit: limit + 1,
  });

  const page = rows.slice(0, limit);

  return {
    items: page.map(({ publicId, mimeType, sizeBytes, createdAt }) => ({
      publicId,
      imageUrl: getImageUrl(publicId, mimeType),
      mimeType,
      sizeBytes,
      createdAt,
    })),
    nextCursor: rows.length > limit ? (page.at(-1)?.id ?? null) : null,
  };
}
