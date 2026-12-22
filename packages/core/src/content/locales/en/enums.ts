export const enums = {
  alertSeverity: {
    alert: "Alert",
    critical: "Critical",
    info: "Informational",
    warning: "Warning",
  },
  dataSource: {
    mock: "Mock",
    satellite: "Satellite",
    sensor: "Sensor",
  },
  mycorrhizalAffinity: {
    high: "High",
    low: "Low",
    medium: "Medium",
    none: "None",
  },
  waterNeed: {
    high: "High",
    low: "Low",
    medium: "Medium",
  },
  zoneStatus: {
    needsAttention: "Needs attention",
    needsWater: "Needs watering",
    offline: "Offline",
    optimal: "Optimal",
    unknown: "No data",
  },
} as const;
