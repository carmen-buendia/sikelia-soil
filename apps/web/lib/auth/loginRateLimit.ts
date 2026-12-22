import { createHash } from "node:crypto";
import { rateLimit } from "../api/rateLimit";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export async function checkLoginRateLimit(email: string, clientIp?: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const emailKey = createHash("sha256").update(normalizedEmail).digest("hex");
  const accountLimit = await rateLimit({
    key: `auth:login:account:${emailKey}`,
    max: 10,
    windowMs: LOGIN_WINDOW_MS,
    requireShared: process.env.NODE_ENV === "production",
  });

  if (!accountLimit.allowed || !clientIp) return accountLimit;

  return rateLimit({
    key: `auth:login:ip:${clientIp}`,
    max: 60,
    windowMs: LOGIN_WINDOW_MS,
    requireShared: process.env.NODE_ENV === "production",
  });
}
