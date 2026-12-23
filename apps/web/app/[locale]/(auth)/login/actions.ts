"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { verifyPassword } from "@/lib/auth/hash";
import { createSession, COOKIE_NAME } from "@/lib/auth/session";
import { checkLoginRateLimit } from "@/lib/auth/loginRateLimit";
import {
  getUserWithCredentialsByEmail,
  updateLastLogin,
  getUserCopernicusCreds,
  getFarmByUserId,
} from "@sikelia-soil/db";

export async function login(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    redirect("/login?error=missingFields");
  }
  const normalizedEmail = email.trim().toLowerCase();

  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const forwardedIps = forwardedFor
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  // La PRIMERA IP del x-forwarded-for es el cliente real.
  // La última suele ser el edge/proxy (compartida → falsos rate-limits en móvil).
  const clientIp =
    requestHeaders.get("cf-connecting-ip")?.trim() ||
    requestHeaders.get("x-real-ip")?.trim() ||
    forwardedIps?.[0];

  // Fail-open: si el rate limiter peta (Turso lento, timeout…), no bloqueamos el login.
  // Antes un throw aquí = 500 → diálogo "reload" en Safari iOS.
  try {
    const rl = await checkLoginRateLimit(normalizedEmail, clientIp);
    if (!rl.allowed) {
      redirect("/login?error=rateLimited");
    }
  } catch (e) {
    console.warn("[login] rate limit check failed, allowing login:", e);
  }

  let user;
  try {
    user = await getUserWithCredentialsByEmail(normalizedEmail);
  } catch (e) {
    console.error("[login] getUserWithCredentialsByEmail failed:", e);
    redirect("/login?error=unknown");
  }

  if (!user || user.status !== "active") {
    redirect("/login?error=invalidCredentials");
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    redirect("/login?error=invalidCredentials");
  }

  try {
    await updateLastLogin(user.id);
  } catch (e) {
    // No es crítico; seguimos con el login.
    console.warn("[login] updateLastLogin failed:", e);
  }

  const token = await createSession({
    id: user.id,
    email: user.email,
    name: user.name,
  });

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  let hasBoth = true;
  try {
    const [creds, farm] = await Promise.all([
      getUserCopernicusCreds(user.id),
      getFarmByUserId(user.id),
    ]);
    hasBoth = Boolean(creds && farm?.boundaryGeoJson);
  } catch (e) {
    console.warn("[login] onboarding check failed:", e);
  }

  redirect(hasBoth ? "/dashboard" : "/onboarding");
}

export async function logout() {
  (await cookies()).delete(COOKIE_NAME);
  return { ok: true };
}
