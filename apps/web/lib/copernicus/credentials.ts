// apps/web/lib/copernicus/credentials.ts
import {
  getUserCopernicusCreds,
  markCopernicusCredsUsed,
} from "@sikelia-soil/db";
import { decryptSecret } from "@/lib/crypto/credentials";

export interface CopernicusCreds {
  instanceId: string;
  clientId: string;
  clientSecret: string;
  source: "user" | "env";
}

function getFallbackAllowlist(): Set<string> {
  const raw = process.env.COPERNICUS_FALLBACK_ALLOWLIST ?? "";
  return new Set(
    raw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

/**
 * Decide qué credenciales usar para el usuario actual:
 *   1. BYOK: las del usuario (cifradas en DB)
 *   2. Env fallback: SOLO si el email está en COPERNICUS_FALLBACK_ALLOWLIST
 *   3. null → el caller responde 412 y el frontend redirige a configuración
 */
export async function resolveCopernicusCreds(
  userId: string,
  userEmail: string,
): Promise<CopernicusCreds | null> {
  // 1. BYOK
  const own = await getUserCopernicusCreds(userId);
  if (own) {
    try {
      markCopernicusCredsUsed(userId).catch(() => {
        // tracking no bloqueante
      });
      return {
        instanceId: own.instanceId,
        clientId: own.clientId,
        clientSecret: decryptSecret(own.clientSecretEnc),
        source: "user",
      };
    } catch (e) {
      console.error(
        `[copernicus] failed to decrypt user secret (userId=${userId}):`,
        e,
      );
      // cae al fallback si por lo que sea no se puede descifrar
    }
  }

  // 2. Env fallback (solo allowlist)
  if (getFallbackAllowlist().has(userEmail.toLowerCase())) {
    const instanceId = process.env.COPERNICUS_INSTANCE_ID;
    const clientId = process.env.COPERNICUS_CLIENT_ID;
    const clientSecret = process.env.COPERNICUS_CLIENT_SECRET;
    if (instanceId && clientId && clientSecret) {
      return { instanceId, clientId, clientSecret, source: "env" };
    }
  }

  // 3. Sin credenciales
  return null;
}
