import "server-only";

import { headers } from "next/headers";
import { cache } from "react";

import { appRouter, createTRPCContext } from "@imglink/api";

export const getServerCaller = cache(async () =>
  appRouter.createCaller(await createTRPCContext({ headers: await headers() })),
);
