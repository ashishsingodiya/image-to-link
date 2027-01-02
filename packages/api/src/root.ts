import { imageRouter } from "./router/image";
import { uploadRouter } from "./router/upload";
import { createTRPCRouter } from "./trpc";

export const appRouter = createTRPCRouter({
  image: imageRouter,
  upload: uploadRouter,
});

export type AppRouter = typeof appRouter;
