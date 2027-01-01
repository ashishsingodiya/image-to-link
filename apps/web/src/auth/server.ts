import "server-only";

import { headers } from "next/headers";
import { cache } from "react";

import { auth } from "@imglink/auth";

/** The current session or null. Looked up once per request. */
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);
