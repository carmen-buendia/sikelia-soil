// apps/web/lib/auth/getCurrentUser.ts
import { cookies } from "next/headers";
import { COOKIE_NAME, verifySession } from "./session";

export async function getCurrentUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySession(token);
  return session?.userId ?? null;
}
