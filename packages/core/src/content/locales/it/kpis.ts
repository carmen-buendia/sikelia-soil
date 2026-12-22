// packages/core/src/content/locales/it/kpis.ts
export const kpis = {
  "kpi-soil-health": {
    label: "Salute del suolo",
    subtext: "Indice SHI",
    help: "Indice di salute del suolo (SHI) da 0 a 100. Combina indicatori fisici, chimici e biologici: più è alto, più il suolo è sano.",
  },
  "kpi-water-stress": {
    label: "Stress idrico",
    subtext: "Basso · stabile",
    help: "Mancanza d'acqua nelle piante su una scala da 0 (senza stress) a 1 (stress severo).",
  },
  "kpi-soil-moisture": {
    label: "Umidità del suolo",
    subtext: "Sentinel-1 SAR",
    help: "Acqua nello strato superficiale del suolo, stimata con il radar Sentinel-1 (SAR) di Copernicus.",
  },
  "kpi-organic-carbon": {
    label: "Carbonio organico (COS)",
    subtext: "↑ +0,3% questo ciclo",
    help: "Percentuale di carbonio organico nel suolo. Più carbonio significa maggiore fertilità e migliore ritenzione idrica.",
  },
  "kpi-co2": {
    label: "CO₂ sequestrato",
    subtext: "Cattura stimata",
    help: "Tonnellate di CO₂ per ettaro immagazzinate nel suolo, stimate a partire da COS, densità apparente e profondità.",
  },
  "kpi-mycorrhiza": {
    label: "Reti micorriziche",
    subtext: "Rete fungina attiva",
    help: "Reti di funghi micorrizici attive. Collegano le radici e aiutano le piante ad assorbire acqua e nutrienti.",
  },
  "kpi-ndvi": {
    label: "NDVI",
    subtext: "vigore satellitare",
    help: "Indice medio di vegetazione dell'azienda nell'ultima scena Sentinel-2 senza nuvole. Verde alto = coltura sana; marrone = suolo nudo o stress.",
  },
  "kpi-ndmi": {
    label: "NDMI",
    subtext: "umidità vegetale",
    help: "Normalized Difference Moisture Index. Contenuto d'acqua nella vegetazione. Valori alti = più umidità; < 0,05 = possibile stress idrico.",
  },
  "kpi-bsi": {
    label: "BSI",
    subtext: "suolo nudo",
    help: "Bare Soil Index. Valori alti indicano più suolo privo di copertura (erosione, degrado). Complementare inverso della copertura vegetale.",
  },
} as const;
