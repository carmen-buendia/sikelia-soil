// packages/db/src/schema/copernicus.ts
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./auth";

export const userCopernicusCredentials = sqliteTable(
  "user_copernicus_credentials",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    instanceId: text("instance_id").notNull(),
    clientId: text("client_id").notNull(),
    /** AES-256-GCM ciphertext: base64( iv(12) || tag(16) || ct ) */
    clientSecretEnc: text("client_secret_enc").notNull(),
    lastUsedAt: text("last_used_at"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
);