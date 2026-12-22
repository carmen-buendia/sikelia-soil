// packages/core/src/content/locales/it/enums.ts
export const enums = {
  alertSeverity: {
    alert: "Allerta",
    critical: "Critica",
    info: "Informazione",
    warning: "Avvertenza",
  },
  dataSource: {
    mock: "Mock",
    satellite: "Satellite",
    sensor: "Sensor",
  },
  mycorrhizalAffinity: {
    high: "Alta",
    low: "Baja",
    medium: "Media",
    none: "Ninguna",
  },
  waterNeed: {
    high: "Alta",
    low: "Baja",
    medium: "Media",
  },
  zoneStatus: {
    needsAttention: "Richiede attenzione",
    needsWater: "Necessita di irrigazione",
    offline: "Offline",
    optimal: "Ottimale",
    unknown: "Senza dati",
  },
} as const;
