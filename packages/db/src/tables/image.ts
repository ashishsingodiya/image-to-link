import { sql } from "drizzle-orm";
import { index, pgEnum, pgTable } from "drizzle-orm/pg-core";

import type { ImageType } from "@imglink/shared";

import { user } from "./auth";

export const imageStatus = pgEnum("image_status", ["pending", "ready"]);

export const image = pgTable(
  "image",
  (t) => ({
    id: t
      .uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    publicId: t.text().notNull().unique(),
    userId: t.text().references(() => user.id, { onDelete: "restrict" }),
    status: imageStatus().notNull().default("pending"),
    mimeType: t.text().$type<ImageType>().notNull(),
    sizeBytes: t.integer().notNull(),
    width: t.integer(),
    height: t.integer(),
    deleteTokenHash: t.text(),
    expiresAt: t.timestamp({ withTimezone: true }),
    lastViewedAt: t.timestamp({ withTimezone: true }),
    createdAt: t.timestamp({ withTimezone: true }).notNull().defaultNow(),
  }),
  (table) => [
    index("image_user_id_id_idx").on(table.userId, table.id),
    index("image_expires_at_idx").on(table.expiresAt),
  ],
);
