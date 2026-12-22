// packages/core/src/content/locales/it/soil-health.ts
export const soilHealth = {
  badge: "Rete micorrizica",
  description:
    "Reti AMF ed ECM, glomalina, biorisanamento e bioindicatori dell'ecosistema.",
  title: "Salute biologica del suolo",
} as const;

export const soilHealthTabs = {
  bioindicators: {
    addNote: "Aggiungi nota al diario di campo",
    categoryFungi: "Funghi",
    categoryOther: "Altro",
    categoryPest: "Parassita",
    categoryWeather: "Meteo",
    descTitle: "Descrizione",
    description:
      "Picco in autunno. Il micelio lavora tutto l'anno; i funghi sono solo il segnale che la rete fungina è attiva.",
    emptyJournal:
      "Nessuna nota nel diario. Usa il modulo sopra per aggiungere la prima.",
    endemic: "Endemismo:",
    endemicFalse: "Cosmopolita",
    endemicTrue: "Endemica di Sikelia 🌍",
    fieldJournal: "Diario di campo",
    findingType: "Tipo di reperto",
    habitat: "Habitat:",
    idealCO2: "CO₂ ideale",
    idealHumidity: "Umidità ideale",
    idealTemp: "Temperatura ideale",
    noSystems: "Nessun sistema",
    optimalTitle: "Condizioni di fruttificazione",
    placeholder: "Es.: comparsa di funghi, morso di insetti, gelo...",
    roleBio: "🔬 Bioindicatore",
    roleBoth: "🔬 + 🍽 Entrambi",
    roleCult: "🍽 Sottoprodotto",
    saveNote: "Salva nota",
    season: "Stagione:",
    title: "Bioindicatori stagionali",
    trackingNote:
      "I funghi spuntano in autunno, ma il micelio resta attivo sottoterra tutto l'anno.",
    trackingTitle: "Monitoraggio delle condizioni · {name}",
    typeAMF: "AMF · Arbuscular",
    typeECM: "ECM · Ectomicorrícica",
    typeNone: "Saprofita",
    zone: "Zona",
  },

  networks: {
    amfColonisation: "Colonizzazione AMF",
    amfHosts: "AMF · {count} ospiti",
    description:
      "Il micelio collega le radici tutto l'anno. I funghi sono il suo bioindicatore stagionale.",
    ecmColonisation: "Colonizzazione ECM",
    ecmHosts: "ECM · {count} ospiti",
    empty: "Nessun sistema registrato. Aggiungine uno nel CRUD delle colture.",
    hostsCount:
      "{count} ospiti monitorati. La maggior parte forma micorrize arbuscolari (AMF). I pini formano ectomicorrize (ECM).",
    networkType: "Tipo di rete",
    title: "Reti attive del sistema",
    typeAmf: "Arbuscolare (AMF)",
    typeEcm: "Ectomicorrizica (ECM)",
    typeUndefined: "Non definita",
  },

  remediation: {
    cadmium: "Cadmio (Cd)",
    chart1Desc: "Livelli misurati trimestralmente rispetto alla soglia di riferimento",
    chart1Note:
      "Cadmio mostrato ×10 per maggiore visibilità. Soglia di riferimento (Pb): {lead} mg/kg.",
    chart1Title: "1. Evoluzione degli contaminanti",
    chart2Desc:
      "Ogni contaminante espresso come percentuale della soglia legale. 100% = al limite",
    chart2Title: "2. Stato attuale rispetto alla soglia",
    chart3Desc: "Percentuale di riduzione rispetto alla baseline di {period}",
    chart3Note:
      "Al ritmo attuale, si prevede di raggiungere la soglia di Pb entro {date}.",
    chart3Title: "3. Progresso cumulativo",
    chart4Desc:
      "Il pH, la biomassa fungina e la colonizzazione micorrizica sono i motori del biorisanamento.",
    chart4Note:
      "La biomassa fungina sale da 18 a 38 µg/g, la glomalina da 0,8 a 1,7 mg/g e la colonizzazione AMF dal 15 al 38%. Il pH si avvicina alla neutralità, riducendo la mobilità dei metalli pesanti.",
    chart4Title: "4. Salute del suolo nell'area contaminata",
    currentState:
      "Stato attuale degli contaminanti rispetto alle soglie di riferimento.",
    empty:
      "Nessun sistema registrato. Creane uno in /crops per vedere i dati.",
    expectedCompletion: "Obiettivo",
    fungiDesc:
      "I funghi saprofiti e micorrizici accumulano metalli pesanti nella biomassa e degradano gli idrocarburi tramite vie enzimatiche.",
    fungiTitle: "Funghi biorisanatori",
    hydrocarbons: "Idrocarburi",
    lead: "Piombo (Pb)",
    limit: "Limite",
    mercury: "Mercurio (Hg)",
    plantsDesc:
      "Lo sparto trattiene il suolo, la senape bioaccumula metalli e il girasole estrai piombo e cadmio dal profilo superficiale.",
    plantsTitle: "Piante fitorisanatrici",
    series: {
      amfColonisation: "Colonizzazione AMF (%)",
      cadmium: "Cadmio × 10 (mg/kg)",
      cadmiumReduced: "Cadmio ridotto (%)",
      currentPct: "Attuale (% della soglia)",
      fungalBiomass: "Biomassa fungina (µg/g)",
      glomalin: "Glomalina × 10 (mg/g)",
      hydrocarbons: "Idrocarburi (mg/kg)",
      hydrocarbonsReduced: "Idrocarburi ridotti (%)",
      lead: "Piombo (mg/kg)",
      leadReduced: "Piombo ridotto (%)",
      leadThreshold: "Soglia Pb",
      mercuryReduced: "Mercurio ridotto (%)",
      ph: "pH × 10",
      threshold100: "Soglia (100%)",
    },
    startYear: "Inizio",
    title: "Contaminazione storica e biorisanamento",
    unknownRegion: "Zona sconosciuta",
  },

  summary: {
    avgColonisation: "Colonizzazione AMF media",
    description:
      "Il micelio collega le radici tutto l'anno. I funghi sono il suo bioindicatore stagionale.",
    empty:
      "Nessun sistema registrato. Aggiungi una coltura nel CRUD per vedere il riepilogo della salute del suolo.",
    goToBioindicators: "Bioindicatori",
    goToBioindicatorsDesc: "Funghi autunnali e monitoraggio",
    goToNetworks: "Reti attive",
    goToNetworksDesc: "{count} ospiti monitorati",
    goToRemediation: "Biorisanamento",
    goToRemediationDesc: "Piano di recupero della zona nord-est",
    hydroFromTo: "da 45 a {to} mg/kg",
    hydroReduction: "Riduzione degli idrocarburi",
    inCrops: "in {count} colture",
    leadFromTo: "da 15,2 a {to} mg/kg",
    leadReduction: "Riduzione del piombo",
    noHydroData: "Nessun dato sugli idrocarburi",
    noLeadData: "Nessun dato sul piombo",
    title: "La rete invisibile che rigenera il suolo",
  },
} as const;
