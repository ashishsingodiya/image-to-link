import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    STORAGE_ENDPOINT: z.url(),
    STORAGE_REGION: z.string().min(1).default("auto"),
    STORAGE_FORCE_PATH_STYLE: z.stringbool().default(false),
    STORAGE_ACCESS_KEY_ID: z.string().min(1),
    STORAGE_SECRET_ACCESS_KEY: z.string().min(1),
    STORAGE_UPLOADS_BUCKET: z.string().min(1),
    STORAGE_LIVE_BUCKET: z.string().min(1),
    STORAGE_PUBLIC_URL: z.url(),
  },
  runtimeEnv: process.env,
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
});
