import { describe, expect, it } from "vitest";
import { createBioindicatorObservation } from "./bioindicators.utils";

describe("createBioindicatorObservation", () => {
  it("creates a complete field-journal observation", () => {
    expect(
      createBioindicatorObservation(
        "zone-1",
        "Aparecen hongos",
        "fungi",
        "Diario de campo",
        "obs-1",
        "2026-12-22T10:00:00.000Z",
      ),
    ).toEqual({
      id: "obs-1",
      systemId: "zone-1",
      key: "bioindicator",
      text: "Aparecen hongos",
      level: "info",
      category: "fungi",
      meta: {
        source: "Diario de campo",
        date: "2026-12-22T10:00:00.000Z",
      },
    });
  });
});
