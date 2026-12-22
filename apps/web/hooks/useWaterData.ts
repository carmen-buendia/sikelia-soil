"use client";

interface WaterZone {
  id: string;
  sensorId: string;
  location: string;
  soilType: string;
  currentCropId?: string;
  current: number;
  history: number[];
  trend: "up" | "down" | "stable";
  lastWateringHoursAgo: number | "auto";
  min: number;
  optimal: number;
  max: number;
}

interface WaterClimate {
  temperature: { value: number; unit: string; feelsLike: number };
  ambientHumidity: { value: number; unit: string; windKmh: number };
  evapotranspiration: {
    value: number;
    unit: string;
    irrigationHint: number;
  };
}

interface WaterControl {
  autoIrrigation: {
    enabled: boolean;
    nextInHours: number;
    durationMinutes: number;
  };
  consumption: {
    current: number;
    limit: number;
    unit: string;
    periodHours: number;
  };
}

interface WaterForecast {
  airTempC: number;
  irrigationIncreasePercent: number;
}

export type WaterData =
  | { hasData: false }
  | {
      hasData: true;
      zones: WaterZone[];
      climate: WaterClimate;
      waterControl: WaterControl;
      forecast: WaterForecast;
      lastReadingMinutes: number;
      average: number;
      criticalZones: number;
      optimalZones: number;
    };

export function useWaterData(): WaterData {
  return { hasData: false };
}
