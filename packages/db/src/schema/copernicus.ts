// packages/db/src/schema/copernicus.ts
import { eq } from "drizzle-orm";
import crypto from "crypto";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./auth";
import { createDb } from "../client";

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

export const copernicusCredentials = sqliteTable("copernicus_credentials", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),

  /** Para WMS: Instance ID de la Configuration Utility */
  instanceId: text("instance_id").notNull(),

  /** Para Statistical API: OAuth client (opcionales si solo usas WMS) */
  clientId: text("client_id"),
  clientSecretEncrypted: text("client_secret_encrypted"),

  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export type CopernicusCredentialsRow =
  typeof copernicusCredentials.$inferSelect;
export interface CopernicusCredRow {
  instanceId: string;
  clientId: string | null;
  clientSecretEncrypted: string | null;
  updatedAt: Date;
}

/**
 * Devuelve la fila de credenciales del usuario, o null si no tiene.
 */
export async function getCopernicusCredentialsByUserId(
  userId: string,
): Promise<CopernicusCredRow | null> {
  const db = await createDb();
  const [row] = await db
    .select()
    .from(copernicusCredentials)
    .where(eq(copernicusCredentials.userId, userId))
    .limit(1);

  if (!row) return null;

  return {
    instanceId: row.instanceId,
    clientId: row.clientId ?? null,
    clientSecretEncrypted: row.clientSecretEncrypted ?? null,
    updatedAt: row.updatedAt,
  };
}

/**
 * Solo el Instance ID (para WMS). No necesita client_id/secret.
 */
export async function getCopernicusInstanceIdByUserId(
  userId: string,
): Promise<string | null> {
  const db = await createDb();
  const [row] = await db
    .select({ instanceId: copernicusCredentials.instanceId })
    .from(copernicusCredentials)
    .where(eq(copernicusCredentials.userId, userId))
    .limit(1);

  return row?.instanceId ?? null;
}

export async function upsertCopernicusCredentials(params: {
  userId: string;
  instanceId: string;
  clientId: string | null;
  clientSecretEncrypted: string | null;
}): Promise<void> {
  const db = await createDb();
  const [existing] = await db
    .select({ id: copernicusCredentials.id })
    .from(copernicusCredentials)
    .where(eq(copernicusCredentials.userId, params.userId))
    .limit(1);

  const now = new Date();

  if (existing) {
    await db
      .update(copernicusCredentials)
      .set({
        instanceId: params.instanceId,
        clientId: params.clientId,
        clientSecretEncrypted: params.clientSecretEncrypted,
        updatedAt: now,
      })
      .where(eq(copernicusCredentials.userId, params.userId));
  } else {
    await db.insert(copernicusCredentials).values({
      id: crypto.randomUUID(),
      userId: params.userId,
      instanceId: params.instanceId,
      clientId: params.clientId,
      clientSecretEncrypted: params.clientSecretEncrypted,
      createdAt: now,
      updatedAt: now,
    });
  }
}

export async function deleteCopernicusCredentials(
  userId: string,
): Promise<void> {
  const db = await createDb();
  await db
    .delete(copernicusCredentials)
    .where(eq(copernicusCredentials.userId, userId));
}
