// apps/web/lib/auth/getCurrentUser.ts
import { cookies } from "next/headers";
import { COOKIE_NAME, verifySession } from "./session";

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
}

/**
 * Devuelve el usuario desde el JWT (sin DB).
 * El JWT ya contiene { userId, email, name } (ver session.ts).
 *
 * Trade-off: si suspendes a un usuario, su sesión sigue válida hasta que
 * expire el JWT (7d). Para app privada es aceptable. Si necesitas
 * revocation instantánea, hay que añadir una revocation list en DB
 * (no urgente).
 *
 * Por qué importa: cada request a /dashboard, /crops, /engine... pasa por
 * este layout. Si tocara DB, un timeout de Turso colgaría toda la UI.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySession(token);
  if (!session) return null;

  return {
    id: session.userId,
    email: session.email,
    name: session.name,
  };
}

export async function getCurrentUserId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.id ?? null;
}
