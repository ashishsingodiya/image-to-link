import { and, eq, isNull } from "@imglink/db";
import { db } from "@imglink/db/client";
import { image } from "@imglink/db/schema";
import { createPublicId } from "@imglink/shared";
import {
  copyObject,
  createPresignedUploadUrl,
  readObjectStart,
} from "@imglink/storage";

import { ServiceError } from "../errors";
import { getImageFileName, getImageUrl } from "../lib/image-file";
import { detectImageType, IMAGE_START_BYTES } from "./detect-image-type";
import {
  completeUploadInputSchema,
  createUploadInputSchema,
  type CompleteUploadInput,
  type CreateUploadInput,
} from "./schemas";

// Short, so that a deleted image disappears within about 5 minutes.
const IMAGE_CACHE_CONTROL = "public, max-age=300";

/** Part 1: save a pending image and return a link to upload the file to. */
export async function createUpload(payload: CreateUploadInput) {
  const { userId, mimeType, sizeBytes } =
    await createUploadInputSchema.parseAsync(payload);

  const publicId = createPublicId();
  const { uploadUrl, requiredHeaders } = await createPresignedUploadUrl({
    bucket: "uploads",
    key: publicId,
    mimeType,
    sizeBytes,
  });

  await db.insert(image).values({ publicId, userId, mimeType, sizeBytes });

  return { publicId, uploadUrl, requiredHeaders };
}

/** Part 3: check the uploaded file, make it live and return its URL. */
export async function completeUpload(payload: CompleteUploadInput) {
  const { userId, publicId } =
    await completeUploadInputSchema.parseAsync(payload);

  const found = await db.query.image.findFirst({
    columns: { id: true, status: true, mimeType: true },
    where: and(
      eq(image.publicId, publicId),
      userId ? eq(image.userId, userId) : isNull(image.userId),
    ),
  });
  if (!found) {
    throw new ServiceError("NOT_FOUND", "Upload not found");
  }

  // Already done, for example when the browser retries after a lost connection.
  if (found.status === "ready") {
    return { publicId, imageUrl: getImageUrl(publicId, found.mimeType) };
  }

  const file = await readObjectStart({
    bucket: "uploads",
    key: publicId,
    byteCount: IMAGE_START_BYTES,
  });
  if (!file) {
    throw new ServiceError("BAD_REQUEST", "The file was not uploaded");
  }

  const mimeType = detectImageType(file.bytes);
  if (!mimeType) {
    await db.delete(image).where(eq(image.id, found.id));
    throw new ServiceError("BAD_REQUEST", "This file is not a real image");
  }

  await copyObject({
    from: { bucket: "uploads", key: publicId, etag: file.etag },
    to: {
      bucket: "live",
      key: getImageFileName(publicId, mimeType),
      mimeType,
      cacheControl: IMAGE_CACHE_CONTROL,
    },
  });

  await db
    .update(image)
    .set({ status: "ready", mimeType })
    .where(eq(image.id, found.id));

  return { publicId, imageUrl: getImageUrl(publicId, mimeType) };
}
