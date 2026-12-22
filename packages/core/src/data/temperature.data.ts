import type { TemperatureZone } from "../types/monitoring/monitoring.types";

export const TEMPERATURE_ZONES: TemperatureZone[] = [];
export const TEMPERATURE_CLIMATE = null;

export function getAverageTemperature(): number | null {
  return null;
}

export function getHighTempZones(): TemperatureZone[] {
  return [];
}

export function getOptimalTempZones(): TemperatureZone[] {
  return [];
}

export function getTempStatusColor(current: number, optimal: number): string {
  if (current <= optimal) return "bg-green-100 text-green-800";
  if (current <= optimal + 5) return "bg-yellow-100 text-yellow-800";
  return "bg-red-100 text-red-800";
}

export function getTempStatusText(current: number, optimal: number): string {
  if (current <= optimal) return "Óptimo";
  if (current <= optimal + 5) return "Moderado";
  return "Alta · Proteger";
}
