import type { ZoneData } from "./zones.types";

// ============================================
// TIPOS BASE PARA ZONAS
// ============================================

export interface BaseZone {
  id: string;
  zone: string;
  current: number;
  optimal: number;
  min: number;
  max: number;
  history: number[];
  unit: string;
  trend: "up" | "down" | "stable";
  soilType: string;
  status: "excelente" | "buena" | "baja" | "muy baja";
  icon: string;
  location: string;
}

export interface LightZone extends BaseZone {
  uv: number;
  hours: number;
}

export interface TemperatureZone extends BaseZone {
  hours?: number;
}

export interface WaterZone extends BaseZone {
  sensorId: string;
  lastWatering: string;
}

export interface HistoricalDataPoint {
  day: string;
  value: number;
  optimal: number;
}

// ============================================
// TIPOS PARA RECOMENDACIONES
// ============================================

export interface DashboardRecommendation {
  text: string;
  action: string;
  color: string;
  bg: string;
  border: string;
}

// ============================================
// TIPOS PARA GARDEN ZONE (Dashboard)
// ============================================

export interface GardenZone {
  id: string;
  name: string;
  type: string;
  location: string;
  moisture: number;
  temperature: number;
  light: number;
  wind: number;
  status: string;
  lastUpdate: string;
  icon: string;
}

// ============================================
// TIPOS PARA DASHBOARD
// ============================================

export interface DashboardKpi {
  id?: string; // clave para buscar en locale.kpis
  value: string;
  label?: string; // opcional: si no viene, se resuelve por id
  icon: string;
  subtext?: string;
  help?: string;
}

export interface CarbonSummary {
  organicCarbonPercent: number | null;
  bulkDensity: number | null;
  depth: number;
  co2Sequestration: number | null;
}

export interface DashboardData {
  stats: {
    avgHumidity: number | null;
    avgTemperature: number | null;
    avgLight: number | null;
    activeAlerts: number;
  };
  zones: ZoneData[];
}
