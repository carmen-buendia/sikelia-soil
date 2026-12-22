"use client";

import {
  TEMPERATURE_ZONES,
  TEMPERATURE_CLIMATE,
  getAverageTemperature,
  getHighTempZones,
  getOptimalTempZones,
} from "@sikelia-soil/core";

/** Exposes available temperature data; no sensor readings are connected yet. */
export function useTemperatureData() {
  return {
    zones: TEMPERATURE_ZONES,
    climate: TEMPERATURE_CLIMATE,
    average: getAverageTemperature(),
    highZones: getHighTempZones().length,
    optimalZones: getOptimalTempZones().length,
  };
}
