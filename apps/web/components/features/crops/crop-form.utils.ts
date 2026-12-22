import type { CropSystem } from "@sikelia-soil/core";

export type Coordinates = { lat: number; lng: number };

export interface SystemFormModalProps {
  systemToEdit?: CropSystem;
  onClose: () => void;
}

export function parseGoogleMapsCoordinates(value: string): Coordinates | null {
  const match = value.match(
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)|q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
  );
  if (!match) return null;

  const lat = parseFloat(match[1] || match[3]);
  const lng = parseFloat(match[2] || match[4]);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }
  return { lat, lng };
}

export function templateIcon(template: string): string {
  if (template === "woody") return "🌳";
  if (template === "cover-fallow") return "🌿";
  return "🌱";
}
