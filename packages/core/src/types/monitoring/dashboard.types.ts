import type { ZoneData } from "../agriculture/zones.types";

export interface DashboardKpi {
  id?: string;
  value: string;
  label?: string;
  icon: string;
  subtext?: string;
  help?: string;
}

export interface CarbonSummary {
  organicCarbonPercent: number | null;
  bulkDensity: number | null;
  depth: number | null;
  co2Sequestration: number | null;
}

export interface DashboardData {
  stats: {
    avgHumidity: number | null;
    avgTemperature: number | null;
    avgLight: number | null;
    activeAlerts: number | null;
  };
  zones: ZoneData[];
}
