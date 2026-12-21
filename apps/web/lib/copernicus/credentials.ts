// apps/web/lib/copernicus/credentials.ts
import {
  getCopernicusCredentialsByUserId,
  getCopernicusInstanceIdByUserId,
} from "@sikelia-soil/db";
import { decryptSecret } from "@/lib/crypto/secretBox";

export interface CopernicusCreds {
  instanceId: string;
  clientId: string;
  clientSecret: string;
  source: "user" | "env";
}

export async function resolveCopernicusCreds(
  userId: string,
  _email?: string,
): Promise<CopernicusCreds | null> {
  try {
    const row = await getCopernicusCredentialsByUserId(userId);
    if (row && row.instanceId && row.clientId && row.clientSecretEncrypted) {
      return {
        instanceId: row.instanceId,
        clientId: row.clientId,
        clientSecret: decryptSecret(row.clientSecretEncrypted),
        source: "user",
      };
    }
  } catch (err) {
    console.warn("[copernicus] DB error leyendo creds, usando env:", err);
  }

  const envInstance = process.env.COPERNICUS_INSTANCE_ID?.trim();
  const envClientId = process.env.COPERNICUS_CLIENT_ID?.trim();
  const envClientSecret = process.env.COPERNICUS_CLIENT_SECRET?.trim();

  if (envInstance && envClientId && envClientSecret) {
    return {
      instanceId: envInstance,
      clientId: envClientId,
      clientSecret: envClientSecret,
      source: "env",
    };
  }
  return null;
}

export async function resolveInstanceId(
  userId: string,
): Promise<string | null> {
  try {
    const userInstance = await getCopernicusInstanceIdByUserId(userId);
    if (userInstance) return userInstance;
  } catch (err) {
    console.warn("[copernicus] DB error leyendo instanceId, usando env:", err);
  }
  return process.env.COPERNICUS_INSTANCE_ID?.trim() ?? null;
}
