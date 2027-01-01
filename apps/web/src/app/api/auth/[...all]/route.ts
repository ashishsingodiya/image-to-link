import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@imglink/auth";

export const { GET, POST } = toNextJsHandler(auth);
