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
    !email ||
    typeof password !== "string" ||
    !password
  ) {
    redirect("/login?error=missingFields");
  }

  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const forwardedIps = forwardedFor
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const clientIp =
    requestHeaders.get("cf-connecting-ip")?.trim() ||
    requestHeaders.get("x-real-ip")?.trim() ||
    forwardedIps?.at(-1);
  if (!(await checkLoginRateLimit(email, clientIp)).allowed) {
    redirect("/login?error=rateLimited");
  }

  const user = await getUserWithCredentialsByEmail(email);
  if (!user || user.status !== "active") {
    redirect("/login?error=invalidCredentials");
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    redirect("/login?error=invalidCredentials");
  }

  await updateLastLogin(user.id);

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

  // Onboarding check: si falta creds o parcela → /onboarding.
  // Si el check falla (Turso lento), redirigimos a /dashboard: el
  // OnboardingGuard se encargará de decidir.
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
