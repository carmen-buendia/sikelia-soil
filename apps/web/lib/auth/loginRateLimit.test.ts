import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { checkLoginRateLimit } from "./loginRateLimit";

describe("checkLoginRateLimit", () => {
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
});
