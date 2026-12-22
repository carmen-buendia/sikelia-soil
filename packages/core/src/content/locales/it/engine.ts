// packages/core/src/content/locales/it/engine.ts
export const engine = {
  card: {
    actionLabel: "Azione consigliata",
    markAsDone: "Segna come completato →",
    priorityLabels: {
      high: "Alta",
      info: "Info",
      low: "Bassa",
      medium: "Media",
      urgent: "Urgente",
    },
    sourcePrefix: "Fonte:",
    topicLabels: {
      general: "Generale",
      soil: "Suolo",
      water: "Acqua",
    },
  },

  diagnostics: {
    engineVersion: "Rule Engine v1.0",
    metrics: {
      glomalin: {
        descSuccess:
          "I livelli di struttura del suolo restano stabili.",
        label: "Glomalina",
        threshold: "> 1.5 mg/g",
      },
      mycorrhiza: {
        descWarning:
          "Attività fungina sotto la soglia di riferimento nell'appezzamento.",
        label: "Colonizzazione micorrizica",
        threshold: "> 40%",
      },
      ndvi: {
        descSuccess:
          "Curva ascendente. Crescita vegetativa normale per la sesta settimana di sviluppo.",
        label: "Indice NDVI (vigore)",
        threshold: "> 0.60",
      },
      soilMoisture: {
        descWarning:
          "Il sensore in situ rileva un livello inferiore all'intervallo ottimale per la fase attuale.",
        label: "Umidità del suolo",
        threshold: "65% - 80%",
      },
    },
    statusSuccess: "Ottimale",
    statusWarning: "Allerta",
    subtitle:
      "Osservazioni deterministiche basate sulla fusione dei dati IoT e Copernicus. Non vengono usate scatole nere di IA.",
    title: "Diagnostica del motore delle regole",
  },

  empty: "Nessuna raccomandazione corrisponde ai filtri selezionati.",
  loading: "Caricamento motore…",

  filters: {
    priorities: {
      all: "Tutte",
      high: "Alta",
      info: "Info",
      low: "Bassa",
      medium: "Media",
      urgent: "Urgente",
    },
    priorityLabel: "Priorità:",
    topics: {
      all: "Tutti",
      soil: "Suolo",
      water: "Acqua",
    },
    topicLabel: "Argomento:",
    urgentCount: "{count} urgente",
    urgentCountPlural: "{count} urgenti",
  },

  header: {
    recalculate: "Ricalcola",
    subtitle: "Regole deterministiche · Tracciabilità verificabile",
    title: "Motore decisionale",
  },

  infoBox: {
    description:
      "Il motore valuta i dati dei sensori IoT e Copernicus rispetto a un insieme di regole agronomiche verificabili. Ogni raccomandazione mostra la regola che l'ha attivata, il suo peso e la fonte del dato.",
    title: "🧠 Motore di regole deterministico",
  },
} as const;
