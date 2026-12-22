import { describe, expect, it } from "vitest";
import {
  countRecommendations,
  filterAndSortRecommendations,
} from "./recommendations.utils";
import type { RecommendationItem } from "@sikelia-soil/core";

const recommendation = (
  id: string,
  priority: RecommendationItem["priority"],
  topic: RecommendationItem["topic"],
  confidence: number,
) =>
  ({
    id,
    priority,
    topic,
    confidence,
  }) as RecommendationItem;

describe("recommendation helpers", () => {
  const items = [
    recommendation("low", "low", "soil", 90),
    recommendation("urgent", "urgent", "water", 40),
    recommendation("high", "high", "soil", 80),
  ];

  it("filters and sorts without mutating the source", () => {
    const result = filterAndSortRecommendations(items, "soil", "all");

    expect(result.map((item) => item.id)).toEqual(["high", "low"]);
    expect(items.map((item) => item.id)).toEqual(["low", "urgent", "high"]);
  });

  it("counts totals and priority/topic subsets", () => {
    expect(countRecommendations(items)).toEqual({
      total: 3,
      urgent: 1,
      soil: 2,
      water: 1,
    });
  });
});
