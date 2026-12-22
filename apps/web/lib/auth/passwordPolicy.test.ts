import { describe, expect, it } from "vitest";
import { isPasswordAcceptable } from "./passwordPolicy";

describe("isPasswordAcceptable", () => {
  it("requires at least 12 characters", () => {
    expect(isPasswordAcceptable("Abcdef12345")).toBe(false);
    expect(isPasswordAcceptable("Abcdef123456")).toBe(true);
  });

  it("rejects passwords that bcrypt would truncate", () => {
    expect(isPasswordAcceptable("é".repeat(36))).toBe(true);
    expect(isPasswordAcceptable("é".repeat(37))).toBe(false);
  });

  it("counts Unicode code points rather than UTF-16 units", () => {
    expect(isPasswordAcceptable("🔐".repeat(6))).toBe(false);
    expect(isPasswordAcceptable("🔐".repeat(12))).toBe(true);
  });

  it("rejects non-string values", () => {
    expect(isPasswordAcceptable(null)).toBe(false);
    expect(isPasswordAcceptable(123456789012)).toBe(false);
  });
});
