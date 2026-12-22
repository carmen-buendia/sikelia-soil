import type {
  LightZone,
  HistoricalDataPoint,
} from "../types/monitoring/monitoring.types";

export interface LightForecastPoint {
  day: string;
  value: number;
  uv: number;
}

export const LIGHT_ZONES: LightZone[] = [];
export const LIGHT_HISTORICAL: HistoricalDataPoint[] = [];
export const LIGHT_FORECAST: LightForecastPoint[] = [];
export const LIGHT_CLIMATE = null;
export const LIGHT_SUN_DATA = null;

export function getAverageLight(): number | null {
  return null;
}

export function getLowLightZones(): LightZone[] {
  return [];
}

export function getOptimalLightZones(): LightZone[] {
  return [];
}
