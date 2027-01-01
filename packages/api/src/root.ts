import { imageRouter } from "./router/image";
import { createTRPCRouter } from "./trpc";

export const appRouter = createTRPCRouter({
  image: imageRouter,
});

export type AppRouter = typeof appRouter;
