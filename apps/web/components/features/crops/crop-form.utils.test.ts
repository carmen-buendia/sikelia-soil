import { describe, expect, it } from "vitest";
import { parseGoogleMapsCoordinates, templateIcon } from "./crop-form.utils";

describe("crop form helpers", () => {
  it("parses Google Maps @ coordinates", () => {
    expect(
      parseGoogleMapsCoordinates("https://maps.google.com/@37.123,-4.456,15z"),
    ).toEqual({ lat: 37.123, lng: -4.456 });
  });

  it("parses Google Maps q coordinates", () => {
    expect(
      parseGoogleMapsCoordinates("https://maps.google.com/?q=37.123,-4.456"),
    ).toEqual({ lat: 37.123, lng: -4.456 });
  });

  it("returns null for invalid coordinates", () => {
    expect(parseGoogleMapsCoordinates("Sicilia")).toBeNull();
    expect(
      parseGoogleMapsCoordinates("https://maps.google.com/@91,-181,15z"),
    ).toBeNull();
  });

  it("maps templates to icons", () => {
    expect(templateIcon("woody")).toBe("🌳");
    expect(templateIcon("cover-fallow")).toBe("🌿");
    expect(templateIcon("herbaceous")).toBe("🌱");
  });
});
