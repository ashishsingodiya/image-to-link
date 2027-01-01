import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";

import { auth } from "@imglink/auth";
import { ServiceError } from "@imglink/services";

export async function createTRPCContext(opts: { headers: Headers }) {
  const session = await auth.api.getSession({ headers: opts.headers });
  return { headers: opts.headers, session };
}

export type Context = Awaited<ReturnType<typeof createTRPCContext>>;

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

/** Any signed-in user. `ctx.session` always exists here. */
export const protectedProcedure = publicProcedure.use(({ ctx, next }) => {
  if (!ctx.session) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Please sign in" });
  }
  return next({ ctx: { session: ctx.session } });
});

/** Admins only. */
export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.session.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admins only" });
  }
  return next();
});
