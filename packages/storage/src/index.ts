import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { getBucketName, s3Client, type StorageBucket } from "./client";
import { env } from "./env";

const UPLOAD_URL_SECONDS = 10 * 60;

/** A link that accepts one file of this exact type and size. */
export async function createPresignedUploadUrl(opts: {
  bucket: StorageBucket;
  key: string;
  mimeType: string;
  sizeBytes: number;
}) {
  const command = new PutObjectCommand({
    Bucket: getBucketName(opts.bucket),
    Key: opts.key,
    ContentType: opts.mimeType,
    ContentLength: opts.sizeBytes,
  });
  const uploadUrl = await getSignedUrl(s3Client, command, {
    expiresIn: UPLOAD_URL_SECONDS,
    signableHeaders: new Set(["content-type"]),
  });
  // The browser must send these headers, or the upload is refused.
  return { uploadUrl, requiredHeaders: { "Content-Type": opts.mimeType } };
}

/** Reads only the first bytes of a file. Returns null if it doesn't exist. */
export async function readObjectStart(opts: {
  bucket: StorageBucket;
  key: string;
  byteCount: number;
}) {
  try {
    const file = await s3Client.send(
      new GetObjectCommand({
        Bucket: getBucketName(opts.bucket),
        Key: opts.key,
        Range: `bytes=0-${opts.byteCount - 1}`,
      }),
    );
    if (!file.Body || !file.ETag) return null;
    return { bytes: await file.Body.transformToByteArray(), etag: file.ETag };
  } catch (error) {
    if (error instanceof Error && error.name === "NoSuchKey") return null;
    throw error;
  }
}

/** Copies a file. Fails if it changed since we read it (`etag`). */
export async function copyObject(opts: {
  from: { bucket: StorageBucket; key: string; etag: string };
  to: {
    bucket: StorageBucket;
    key: string;
    mimeType: string;
    cacheControl: string;
  };
}) {
  const { from, to } = opts;
  await s3Client.send(
    new CopyObjectCommand({
      CopySource: `${getBucketName(from.bucket)}/${from.key}`,
      CopySourceIfMatch: from.etag,
      Bucket: getBucketName(to.bucket),
      Key: to.key,
      MetadataDirective: "REPLACE",
      ContentType: to.mimeType,
      CacheControl: to.cacheControl,
    }),
  );
}

/** Deletes a file. Does nothing if it is already gone. */
export async function deleteObject(opts: {
  bucket: StorageBucket;
  key: string;
}) {
  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: getBucketName(opts.bucket),
      Key: opts.key,
    }),
  );
}

/** The public address of a file in the live bucket. */
export function getPublicUrl(key: string): string {
  return `${env.STORAGE_PUBLIC_URL.replace(/\/+$/, "")}/${key}`;
}
