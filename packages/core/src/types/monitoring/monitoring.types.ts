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

export interface HistoricalDataPoint {
  day: string;
  value: number;
  optimal: number;
}
