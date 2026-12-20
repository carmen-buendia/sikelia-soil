// apps/web/app/(auth)/login/actions.ts
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyPassword } from "@/lib/auth/hash";
import { createSession, COOKIE_NAME } from "@/lib/auth/session";
import {
  getUserWithCredentialsByEmail,
  updateLastLogin,
} from "@sikelia-soil/db";

export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    redirect("/login?error=missing_fields");
  }

  const user = await getUserWithCredentialsByEmail(email);

  if (!user || user.status !== "active") {
    redirect("/login?error=invalid_credentials");
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    redirect("/login?error=invalid_credentials");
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

  redirect("/dashboard");
}

export async function logout() {
  (await cookies()).delete(COOKIE_NAME);
  return { ok: true };
}
