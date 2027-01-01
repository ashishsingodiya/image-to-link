import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";

import { ServiceError } from "@imglink/services";

export function createTRPCContext(opts: { headers: Headers }) {
  return { headers: opts.headers };
}

export type Context = ReturnType<typeof createTRPCContext>;

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter: ({ shape, error }) => ({
    ...shape,
    // Never show internal error details to users.
    message:
      error.code === "INTERNAL_SERVER_ERROR"
        ? "Something went wrong. Please try again."
        : shape.message,
  }),
});

const serviceErrorMiddleware = t.middleware(async ({ next }) => {
  const result = await next();
  if (!result.ok && result.error.cause instanceof ServiceError) {
    const { code, message } = result.error.cause;
    throw new TRPCError({ code, message, cause: result.error.cause });
  }
  return result;
});

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure.use(serviceErrorMiddleware);
