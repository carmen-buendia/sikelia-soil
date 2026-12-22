import { describe, expect, it } from "vitest";
import { buildPolygonFromCenter, parseFarmCenter } from "./farm-boundary.utils";

describe("parseFarmCenter", () => {
  it("parses decimal commas and clamps the radius", () => {
    expect(parseFarmCenter("37,6", "14,1", "10")).toEqual({
      lat: 37.6,
      lng: 14.1,
      radiusMeters: 20,
    });
  });

  it("rejects empty and out-of-range coordinates", () => {
    expect(parseFarmCenter("", "", "150")).toBeNull();
    expect(parseFarmCenter("91", "14", "150")).toBeNull();
    expect(parseFarmCenter("90", "14", "150")).toBeNull();
    expect(parseFarmCenter("37", "-181", "150")).toBeNull();
  });
});

describe("buildPolygonFromCenter", () => {
  it("returns a closed polygon around the requested center", () => {
    const polygon = buildPolygonFromCenter(0, 0, 100);
    const ring = polygon.geometry.coordinates[0];

    expect(polygon.type).toBe("Feature");
    expect(ring).toHaveLength(5);
    expect(ring[0]).toEqual(ring[4]);
    expect(ring[0][0]).toBeLessThan(0);
    expect(ring[2][0]).toBeGreaterThan(0);
  });
});
