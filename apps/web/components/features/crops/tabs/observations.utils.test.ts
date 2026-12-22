import { describe, expect, it } from "vitest";
import { formatObservationDate } from "./observations.utils";

describe("formatObservationDate", () => {
  it("formats valid dates and returns placeholders for missing or invalid values", () => {
    expect(formatObservationDate()).toBe("—");
    expect(formatObservationDate("not-a-date")).toBe("—");
    expect(formatObservationDate("2026-12-22")).not.toBe("—");
  });
});
