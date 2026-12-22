import { describe, expect, it } from "vitest";
import { getTrendPresentation } from "./stats-card.utils";

describe("getTrendPresentation", () => {
  it("formats positive and negative trends", () => {
    expect(getTrendPresentation({ delta: 1.2, direction: "up" })).toEqual({
      symbol: "▲",
      color: "text-[#1C7838]",
      delta: "1.20",
    });
    expect(getTrendPresentation({ delta: -0.5, direction: "down" })).toEqual({
      symbol: "▼",
      color: "text-[#A6611A]",
      delta: "0.50",
    });
  });

  it("handles flat and missing trends", () => {
    expect(getTrendPresentation({ delta: 0, direction: "flat" })?.symbol).toBe(
      "—",
    );
    expect(getTrendPresentation()).toBeNull();
  });
});
