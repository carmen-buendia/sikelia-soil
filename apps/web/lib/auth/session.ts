// apps/web/lib/auth/session.ts
import { SignJWT, jwtVerify } from "jose";

const AUTH_SECRET = process.env.AUTH_SECRET;
if (!AUTH_SECRET) {
  throw new Error(
    "AUTH_SECRET is not defined. Generate one with:\n" +
      "  node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\"\n" +
      "and add it to .env.local and Vercel env vars.",
  );
}
if (AUTH_SECRET.length < 32) {
  throw new Error(
    "AUTH_SECRET must be at least 32 characters. Generate one with:\n" +
      "  node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\"",
  );
}

const secret = new TextEncoder().encode(AUTH_SECRET);

export const COOKIE_NAME = "sicilia_session";
const SESSION_DURATION = "7d";
const ISSUER = "sikelia-soil";
const AUDIENCE = "sikelia-soil-web";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
}

/**
 * Crea un JWT con { userId, email, name }.
 * Expira en 7 días. Firmado HS256 con AUTH_SECRET.
 */
export async function createSession(user: {
  id: string;
  email: string;
  name: string;
}): Promise<string> {
  return new SignJWT({
    userId: user.id,
    email: user.email,
    name: user.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(SESSION_DURATION)
    .sign(secret);
}

/**
 * Verifica un token. Devuelve null si:
 * - firma inválida
 * - expirado
 * - issuer/audience no coinciden
 * - payload no tiene los campos esperados
 */
export async function verifySession(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret, {
      issuer: ISSUER,
      audience: AUDIENCE,
    });

    const userId = payload.userId;
    const email = payload.email;
    const name = payload.name;

    if (
      typeof userId !== "string" ||
      typeof email !== "string" ||
      typeof name !== "string"
    ) {
      return null;
    }

    return { userId, email, name };
  } catch {
    return null;
  }
}
