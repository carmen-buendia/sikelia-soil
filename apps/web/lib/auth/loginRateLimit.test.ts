import { randomUUID } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { checkLoginRateLimit } from "./loginRateLimit";

describe("checkLoginRateLimit", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("limits attempts per normalized email", async () => {
    const email = `user-${randomUUID()}@example.test`;

    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await checkLoginRateLimit(email, undefined)).allowed).toBe(true);
    }

    expect(
      (await checkLoginRateLimit(email.toUpperCase(), undefined)).allowed,
    ).toBe(false);
  });

  it("also limits attempts per client IP", async () => {
    const clientIp = `192.0.2.${randomUUID()}`;

    for (let attempt = 0; attempt < 60; attempt += 1) {
      expect(
        (
          await checkLoginRateLimit(
            `user-${randomUUID()}@example.test`,
            clientIp,
          )
        ).allowed,
      ).toBe(true);
    }

    expect(
      (
        await checkLoginRateLimit(
          `user-${randomUUID()}@example.test`,
          clientIp,
        )
      ).allowed,
    ).toBe(false);
  });

  it("fails closed in production when shared rate limiting is unavailable", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("KV_REST_API_URL", "");
    vi.stubEnv("KV_REST_API_TOKEN", "");

    await expect(
      checkLoginRateLimit(`user-${randomUUID()}@example.test`),
    ).rejects.toThrow("Shared rate limiting is required but unavailable");
  });
});
