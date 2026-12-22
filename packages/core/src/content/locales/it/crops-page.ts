// packages/core/src/content/locales/it/crops-page.ts
export const cropsPage = {
  addSystem: "Aggiungi zona",
  backToDirectory: "Torna alla directory",
  badge: "Infrastruttura del suolo",
  editZone: "Modifica zona",
  sentinelTitle: "Azienda · Sentinel-2 (ultima scena)",

  analytics: {
    cycleDesc:
      "Tutti i sistemi condividono la stessa rete sotterranea di micorrize. Le colture di copertura apportano biomassa al micelio; quelle arboree, lettiera e ombra; quelle erbacee, radici profonde. Il maggese permette alla rete fungina di recuperare ed espandersi prima del ciclo successivo di semina.",
    cycleTitle: "Ciclo rigenerativo del sistema",
    desc: "Stessa metodologia (SHI, colonizzazione micorrizica, glomalina) applicata a tutti i sistemi del registro. Evidenza dell'approccio crop-agnostic soil infrastructure.",
    empty: "Aggiungi almeno un sistema da confrontare.",
    interpretationTemplates: {
      "cover-fallow":
        "{name}: in recupero fungino; crescita attesa dopo il riposo.",
      herbaceous:
        "{name}: ciclo breve, colonizzazione AMF moderata; rilevante come rotazione.",
      mixed: "{name}: sinergia tra strati; chiusura del ciclo tramite compost.",
      woody:
        "{name}: micorrizzazione stabile e apporto di lettiera; SHI alto sostenuto.",
    },
    interpretationTitle: "Interpretazione",
    series: {
      colonisation: "Colonizzazione AMF (%)",
      glomalin: "Glomalina (mg/g x 10)",
      shi: "SHI (0-100)",
    },
    thresholds: {
      shiHigh: "SHI ≥ 75 · rete micorrizica consolidata",
      shiLow: "SHI < 50 · rete in recupero",
      shiMid: "SHI 50-74 · rete in sviluppo",
    },
    thresholdsTitle: "Soglie di riferimento",
    title: "Comparatore dei sistemi",
  },

  coverFallow: {
    addCover: "Aggiungi copertura",
    cancelEdit: "Annulla",
    comparatorTitle: "Confronto delle coperture",
    coverTitle: "Copertura vegetale",
    editRotation: "Modifica rotazione",
    editRotationDesc: "Definisci la sequenza di maggese per questo sistema.",
    editRotationTitle: "Configura rotazione",
    fallowTitle: "Maggese",
    noData: "Nessun dato per questo sistema.",
    noObservations: "Nessuna osservazione registrata.",
    observationsTitle: "Osservazioni del sistema",

    presetObservations: [
      {
        id: "preset-barbecho-obs-north",
        key: "north-zone",
        level: "success",
        meta: { source: "campionamento sul campo", date: "{date}" },
        systemId: "preset-barbecho-mediterraneo",
        text: "Zona nord: copertura consolidata",
      },
      {
        id: "preset-barbecho-obs-south",
        key: "south-fallow",
        level: "warning",
        meta: { source: "campionamento sul campo", date: "{date}" },
        systemId: "preset-barbecho-mediterraneo",
        text: "Maggese sud: recupero in corso",
      },
      {
        id: "preset-barbecho-obs-clover",
        key: "clover-nitrogen",
        level: "info",
        meta: { source: "analisi del suolo", date: "{date}" },
        systemId: "preset-barbecho-mediterraneo",
        text: "Trifoglio: fissazione di N entro l'intervallo atteso",
      },
    ],

    rotationLabel: "Avanzamento",
    rotationTitle: "Calendario di rotazione",
    saveRotation: "Salva rotazione",
    series: {
      biomass: "Biomassa (t/ha)",
      cover: "Copertura (%)",
      nitrogen: "N fissato (kg/ha)",
    },
    statusLabels: {
      emergence: "Emergenza",
      highDensity: "Alta densità",
      senescence: "Senescenza",
    },
    tableHeaders: [
      "Specie",
      "Copertura",
      "Biomassa",
      "N",
      "Stagione",
      "Stato",
    ],
  },

  description:
    "Registro dei sistemi colturali e delle coperture. Ogni sistema è definito nel CRUD e apporta le proprie metriche, senza presupporre specie o regione.",
  directoryTitle: "Directory delle zone",
  emptySystems:
    "Non sono ancora stati definiti sistemi colturali. Creali nel registro per vedere le loro metriche.",
  enterButton: "Entra",

  herbaceous: {
    chart1Title: "Andamento NDVI e umidità edafica",
    chart2Title: "Confronto interno: {name} vs {reference}",
    observationsTitle: "Osservazioni di campo",
    role: "Coltura sperimentale e rotazione",
  },

  mixed: {
    balanceTitle: "Flusso idrico e di biomassa",
    compostDesc:
      "Flusso di ritorno: {input} kg/sett. di biomassa vegetale vengono trasformati in {output} kg di compost maturo, restituendo {om} kg/mese di materia organica al suolo.",
    compostTitle: "Chiusura del ciclo biogeochimico",
    role: "Sistema agroforestale misto",
    samplingArea: "Area di campionamento: {area}",
    seriesResidue: "Biomassa (kg/settimana)",
    seriesWater: "Acqua (L/settimana)",
    tableHeaders: ["Coltura", "Area", "Estrazione", "Biomassa residua", "Acqua"],
    vegTitle: "Sottosistema orticolo",
  },

  moistureLabel: "Umidità",

  observations: {
    desc: "Registro oggettivo delle misurazioni, con fonte e data. Nessuna prescrizione: l'interpretazione spetta all'operatore.",
    empty: "Nessuna osservazione registrata.",
    levelLabels: {
      info: "Informativo",
      success: "Dentro l'intervallo",
      warning: "Soglia superata",
    },
    title: "Osservazioni di campo",
  },

  shared: {
    loading: "Caricamento…",
    noData: "Senza dati",
    yAxisProgress: "Avanzamento",
    yAxisValue: "Valore",
  },

  shiLabel: "SHI",

  tabs: {
    analytics: "Analisi",
    observations: "Osservazioni",
  },

  title: "Sistemi colturali",
  viewAnalytics: "Vedi analisi",

  woody: {
    comparatorTitle: "Confronto dei microclimi",
    light: "Radiazione solare",
    moisture: "Umidità edafica",
    mycorrhiza: "Micorrize",
    parcelsCount: "{count} appezzamenti monitorati",
    role: "Sistema arboreo",
    seriesHumidity: "Umidità (%)",
    seriesLight: "Radiazione (%)",
    seriesTemp: "Temperatura (°C)",
    seriesWind: "Vento (km/h)",
    stage: "Fase fenologica",
    temperature: "Temperatura",
    title: "Sistema arboreo",
    wind: "Velocità del vento",
  },
} as const;
