"use server";

import { redirect } from "next/navigation";
import { hashPassword } from "@/lib/auth/hash";
import { isPasswordAcceptable } from "@/lib/auth/passwordPolicy";
import { createUser, DuplicateUserError } from "@sikelia-soil/db";

export async function register(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");
  const name = formData.get("name");

  if (
    typeof email !== "string" ||
    !email ||
    typeof password !== "string" ||
    !password ||
    typeof name !== "string" ||
    !name
  ) {
    redirect("/register?error=missingFields");
  }

  if (!isPasswordAcceptable(password)) {
    redirect("/register?error=weakPassword");
  }

  try {
    const hash = await hashPassword(password);
    await createUser(email, hash, name);
  } catch (error: unknown) {
    if (error instanceof DuplicateUserError) {
      redirect("/register?error=user_exists");
    }

    const message =
      error instanceof Error ? error.message : "Error desconocido";

    console.error("🔥 Error en registro:", message);

    // Redirigimos con el error
    redirect("/register?error=unknown");
  }

  redirect("/onboarding");
}
