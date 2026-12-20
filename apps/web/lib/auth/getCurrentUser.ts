// apps/web/lib/auth/getCurrentUser.ts
import { cookies } from "next/headers";
import { COOKIE_NAME, verifySession } from "./session";

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
}

/**
 * Verifica la cookie y devuelve { id, email, name } desde el JWT.
 * NO toca la DB → las APIs de satélite ya no dependen de Turso para auth.
 *
 * Trade-off: si suspendes a un usuario, su sesión sigue válida hasta que
 * expire el JWT (7d). Para app privada es aceptable; si fuera pública
 * grande, usarías una revocation list en DB.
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

/**
 * Solo el userId. Para sitios que no necesiten email/name.
 */
export async function getCurrentUserId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.id ?? null;
}
