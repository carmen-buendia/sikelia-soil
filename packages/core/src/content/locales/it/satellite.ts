import type { LayerContent, SatelliteLayer } from "../es/satellite";

export const satellite: Record<SatelliteLayer, LayerContent> = {
  NDVI: {
    label: "NDVI",
    description:
      "Indice di vegetazione a differenza normalizzata. Misura il vigore e la copertura vegetale usando le bande rosso (B04) e vicino infrarosso (B08).",
    watches: [
      "Copertura vegetale e vigore complessivo della coltura",
      "Emergenza, sviluppo e senescenza",
      "Zone sottoposte a stress idrico o nutrizionale",
      "Suolo nudo (valori bassi)",
    ],
    legendLabels: [
      "< 0 · Acqua / senza vegetazione",
      "0,0–0,2 · Suolo nudo",
      "0,2–0,3 · Vegetazione rada",
      "0,3–0,4 · Vigore basso",
      "0,4–0,5 · Vigore medio",
      "0,5–0,7 · Vigore alto",
      "> 0,7 · Vigore molto alto",
    ],
    legendNote:
      "Scala agronomica configurata nel tuo evalscript di Sentinel Hub. Si satura nelle colture molto dense.",
  },
  NDI45: {
    label: "NDI45",
    description:
      "Indice di vegetazione che usa le bande red-edge (B05) e rosso (B04). Satura meno dell'NDVI nella vegetazione densa.",
    watches: [
      "Variazioni sottili del vigore quando l'NDVI è già alto",
      "Colture dense dove l'NDVI smette di distinguere",
      "Differenze nella qualità fogliare",
    ],
    legendNote:
      "La tavolozza esatta dipende dall'evalscript configurato in Sentinel Hub. Interpreta la scala dal basso verso l'alto.",
  },
  NDWI: {
    label: "NDWI",
    description:
      "Normalized Difference Water Index. Misura il contenuto d'acqua nella vegetazione e l'acqua superficiale (B03 e B08).",
    watches: [
      "Umidità della vegetazione",
      "Ristagni ed erosione superficiale",
      "Zone con irrigazione eccessiva o insufficiente",
    ],
    legendNote:
      "Valori più alti indicano più acqua. La tavolozza esatta dipende dall'evalscript di Sentinel Hub.",
  },
  RE_NDWI: {
    label: "RE_NDWI",
    description:
      "NDWI con banda red-edge. Distingue meglio l'acqua da edifici e suolo nelle zone eterogenee.",
    watches: [
      "Umidità della coltura con meno confusione tra suolo ed edifici",
      "Zone irrigate di recente",
    ],
    legendNote:
      "Valori più alti indicano più acqua. La tavolozza esatta dipende dall'evalscript di Sentinel Hub.",
  },
  RED_EDGE_NDVI: {
    label: "Red-Edge NDVI",
    description:
      "NDVI con banda red-edge. Più sensibile alla clorofilla e al contenuto di azoto rispetto al NDVI classico.",
    watches: [
      "Stato nutrizionale (azoto)",
      "Clorofilla e stress fisiologico",
      "Carenze nutrizionali prima della diminuzione dell'NDVI",
    ],
    legendNote:
      "Valori più alti indicano maggiore attività fotosintetica e clorofilla. La tavolozza esatta dipende dall'evalscript di Sentinel Hub.",
  },
  BSI: {
    label: "BSI",
    description:
      "Bare Soil Index. Misura la frazione di suolo privo di copertura vegetale usando le bande blu (B02), rosso (B04), NIR (B08) e SWIR (B11).",
    watches: [
      "Superficie di suolo nudo ed erosione",
      "Efficacia delle colture di copertura e della semina diretta",
      "Zone con perdita di copertura vegetale",
    ],
    legendLabels: [
      "< -0,1 · Vegetazione densa",
      "-0,1–0,0 · Vegetazione",
      "0,0–0,1 · Misto / stoppie",
      "0,1–0,2 · Copertura rada",
      "0,2–0,3 · Suolo nudo",
      "> 0,3 · Suolo molto nudo / eroso",
    ],
    legendNote:
      "Valori più alti indicano più suolo nudo: meno favorevole alla rigenerazione. Scala configurata nel tuo evalscript di Sentinel Hub.",
  },
  NDMI: {
    label: "NDMI",
    description:
      "Normalized Difference Moisture Index. Misura l'acqua nella vegetazione usando le bande NIR (B08) e SWIR (B11).",
    watches: [
      "Stress idrico della coltura",
      "Umidità fogliare e contenuto d'acqua della pianta",
      "Risposta all'irrigazione o alla pioggia",
    ],
    legendLabels: [
      "< -0,2 · Molto secco / stress severo",
      "-0,2–0,0 · Secco",
      "0,0–0,2 · Umidità bassa",
      "0,2–0,4 · Umidità media",
      "0,4–0,6 · Umidità alta",
      "> 0,6 · Molto umido",
    ],
    legendNote:
      "Valori più alti indicano maggiore umidità nella vegetazione. Scala configurata nel tuo evalscript di Sentinel Hub.",
  },
  TRUE_COLOR: {
    label: "Colori naturali",
    description:
      "Immagine a colori naturali (B04, B03, B02). Riferimento visivo per orientarsi sul terreno.",
    watches: [
      "Orientamento e riconoscimento del terreno",
      "Nuvole, ombre e cambiamenti visibili",
    ],
  },
};
