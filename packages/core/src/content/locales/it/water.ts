// packages/core/src/content/locales/it/water.ts
export const water = {
  atmosphericDemand: "Domanda atmosferica (ET)",

  climate: {
    evapotranspirationLabel: "Evapotraspirazione",
    evapotranspirationNote: "Irrigazione consigliata: {hint}L/m²",
    humidityLabel: "Umidità ambientale",
    humidityNote: "Vento: {windKmh} km/h",
    temperatureLabel: "Temperatura",
    temperatureNote: "Temperatura percepita: {feelsLike}°C",
  },

  control: {
    advancedConfig: "⚙️ Configurazione avanzata",
    autoIrrigation: "Irrigazione automatica",
    consumptionLimit: "limite",
    consumptionPeriod: "nelle ultime {hours}h",
    consumptionTitle: "Consumo d'acqua",
    duration: "Durata stimata",
    durationMinutes: "{minutes} minuti",
    forecast: "Previsione",
    forecastTemplate:
      "Domani sono previste temperature di {temp}°C. Aumenta l'irrigazione del {percent}% nelle zone critiche.",
    nextInHours: "tra {hours} ore",
    nextScheduled: "Prossima irrigazione programmata",
    quickActions: "Azioni rapide",
    scheduleWatering: "📅 Programma irrigazione",
    status: "Stato",
    statusOff: "Disattivato",
    statusOn: "Attivato",
    title: "Controllo intelligente dell'irrigazione",
  },

  deficit: "Deficit",
  etHigh: "Elevata domanda evaporativa. Il suolo perde umidità rapidamente.",
  etModerate: "Domanda evaporativa moderata.",

  footer: {
    allOperational: "Tutti i sensori sono operativi",
    realtime: "💧 Dati aggiornati in tempo reale dai sensori IoT",
    syncMinutesAgo: "Ultima sincronizzazione: {minutes} minuti fa",
  },

  globalEfficiency: "Efficienza globale",

  header: {
    exportData: "Esporta dati",
    rangeLastWeek: "Ultima settimana",
    subtitle: "Monitoraggio dettagliato dell'umidità per zona",
    title: "Umidità del suolo",
  },

  reserveNormal: "Consumo entro i parametri normali.",
  reserveUsage: "Uso della riserva",
  reserveWarning: "Vicino al limite. Riduci l'irrigazione.",

  stats: {
    activeSensors: "sensori attivi",
    average: "Media generale",
    averageTrend: "↑ 2% rispetto a ieri",
    lastReading: "Ultima lettura",
    needsWater: "Richiedono irrigazione",
    ofZones: "su {count} zone",
    optimalZones: "Zone ottimali",
    urgentAttention: "⚠️ Attenzione urgente",
  },

  statusOptimal: "Ottimale",
  statusRequiresWater: "Richiede acqua",
  stressCritical: "Critico",
  stressDesc:
    "{critical} su {total} zone presentano deficit idrico. Umidità media del sistema: {average}%.",
  stressLow: "Basso",
  stressModerate: "Moderato",
  surplus: "Eccesso",
  systemStress: "Stress idrico del sistema",

  tableBadge: "Tempo reale",
  tableHeaders: {
    balance: "Bilancio",
    current: "Umidità attuale",
    optimal: "Umidità ottimale",
    status: "Stato",
    zone: "Zona",
  },
  tableTitle: "Bilancio idrico per zona",

  wateringInProgress: "Irrigazione in corso...",

  zones: {
    current: "Attuale",
    evolution24h: "Andamento ultime 24h",
    manualWatering: "💧 Irriga manualmente ora",
    nextWatering: "Prossima irrigazione",
    nextWateringLater: "Tra 6-8 ore",
    nextWateringNow: "Immediata",
    optimal: "Ottimale",
    recommendation: "Raccomandazione",
    recommendationKeep: "Mantieni il livello attuale",
    recommendationWater: "Irriga {liters}L/m²",
    sectionTitle: "Monitoraggio per zona",
    trendDown: "In diminuzione",
    trendStable: "Stabile",
    trendUp: "In aumento",
    watering: "Irrigazione",
    wateringAuto: "automatica",
    wateringHoursAgo: "{hours}h fa",
  },
} as const;
