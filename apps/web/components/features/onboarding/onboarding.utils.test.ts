import { describe, expect, it } from "vitest";
import { getMissingOnboardingSteps } from "./onboarding.utils";

describe("getMissingOnboardingSteps", () => {
  it("detects missing credentials and boundary", () => {
    expect(
      getMissingOnboardingSteps(
        { ok: true, status: 200, data: { configured: false } },
        { ok: true, status: 200, data: null },
      ),
    ).toEqual({ credentialsMissing: true, boundaryMissing: true });
  });

  it("does not flag failed requests as missing setup", () => {
    expect(
      getMissingOnboardingSteps(
        { ok: false, status: 500, data: null },
        { ok: false, status: 500, data: null },
      ),
    ).toEqual({ credentialsMissing: false, boundaryMissing: false });
  });
});
