import { and, eq } from "@imglink/db";
import { db } from "@imglink/db/client";
import { image } from "@imglink/db/schema";
import { deleteObject } from "@imglink/storage";

import { ServiceError } from "../errors";
import { getImageFileName } from "../lib/image-file";
import {
  deleteUserImageInputSchema,
  type DeleteUserImageInput,
} from "./schemas";

export async function deleteUserImage(payload: DeleteUserImageInput) {
  const { userId, publicId } =
    await deleteUserImageInputSchema.parseAsync(payload);

  const found = await db.query.image.findFirst({
    columns: { id: true, mimeType: true },
    where: and(
      eq(image.publicId, publicId),
      eq(image.userId, userId),
      eq(image.status, "ready"),
    ),
  });
  if (!found) {
    throw new ServiceError("NOT_FOUND", "Image not found");
  }

  // Delete the file first. If this fails, the row is still there to try again.
  await deleteObject({
    bucket: "live",
    key: getImageFileName(publicId, found.mimeType),
  });
  await db.delete(image).where(eq(image.id, found.id));

  return { publicId };
}
