import { S3Client } from "@aws-sdk/client-s3";

import { env } from "./env";

/** Works with any S3-compatible provider. We use Cloudflare R2. */
export const s3Client = new S3Client({
  region: env.STORAGE_REGION,
  endpoint: env.STORAGE_ENDPOINT,
  forcePathStyle: env.STORAGE_FORCE_PATH_STYLE,
  credentials: {
    accessKeyId: env.STORAGE_ACCESS_KEY_ID,
    secretAccessKey: env.STORAGE_SECRET_ACCESS_KEY,
  },
  // Without this, upload links contain the checksum of an empty file.
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

/** `uploads` holds unchecked files. `live` holds files anyone can open. */
export type StorageBucket = "uploads" | "live";

export function getBucketName(bucket: StorageBucket): string {
  return bucket === "uploads"
    ? env.STORAGE_UPLOADS_BUCKET
    : env.STORAGE_LIVE_BUCKET;
}
