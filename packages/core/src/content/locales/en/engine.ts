export const engine = {
  card: {
    actionLabel: "Recommended action",
    markAsDone: "Mark as done →",
    priorityLabels: {
      high: "High",
      info: "Info",
      low: "Low",
      medium: "Medium",
      urgent: "Urgent",
    },
    sourcePrefix: "Source:",
    topicLabels: {
      general: "General",
      soil: "Soil",
      water: "Water",
    },
  },
  diagnostics: {
    engineVersion: "Rule Engine v1.0",
    metrics: {
      glomalin: {
        descSuccess: "Soil structure levels remain stable.",
        label: "Glomalin",
        threshold: "> 1.5 mg/g",
      },
      mycorrhiza: {
        descWarning:
          "Fungal activity is below the reference threshold for this plot.",
        label: "Mycorrhizal colonisation",
        threshold: "> 40%",
      },
      ndvi: {
        descSuccess:
          "Upward trend. Vegetative growth is normal for week 6 of development.",
        label: "NDVI (vegetation vigour)",
        threshold: "> 0.60",
      },
      soilMoisture: {
        descWarning:
          "The in-situ sensor detects moisture below the optimal range for the current stage.",
        label: "Soil moisture",
        threshold: "65% - 80%",
      },
    },
    statusSuccess: "Optimal",
    statusWarning: "Alert",
    subtitle:
      "Deterministic observations based on IoT and Copernicus data fusion. No AI black boxes.",
    title: "Rule engine diagnostics",
  },
  empty: "No recommendations match the selected filters.",
  loading: "Loading engine…",
  filters: {
    priorities: {
      all: "All",
      high: "High",
      info: "Info",
      low: "Low",
      medium: "Medium",
      urgent: "Urgent",
    },
    priorityLabel: "Priority:",
    topics: {
      all: "All",
      soil: "Soil",
      water: "Water",
    },
    topicLabel: "Topic:",
    urgentCount: "{count} urgent",
    urgentCountPlural: "{count} urgent",
  },
  header: {
    recalculate: "Recalculate",
    subtitle: "Deterministic rules · Auditable traceability",
    title: "Decision engine",
  },
  infoBox: {
    description:
      "The engine evaluates IoT sensor and Copernicus data against auditable agronomic rules. Each recommendation shows the rule that triggered it, its weight, and the data source.",
    title: "🧠 Deterministic rule engine",
  },
} as const;
