export const kpis = {
  "kpi-soil-health": {
    label: "Soil health",
    subtext: "SHI index",
    help: "Soil Health Index (SHI), from 0 to 100. It combines physical, chemical, and biological indicators; higher scores indicate healthier soil.",
  },
  "kpi-water-stress": {
    label: "Water stress",
    subtext: "Low · stable",
    help: "Plant water shortage on a scale from 0 (no stress) to 1 (severe stress).",
  },
  "kpi-soil-moisture": {
    label: "Soil moisture",
    subtext: "Sentinel-1 SAR",
    help: "Water in the topsoil, estimated using Copernicus Sentinel-1 synthetic aperture radar (SAR).",
  },
  "kpi-organic-carbon": {
    label: "Soil organic carbon (SOC)",
    subtext: "↑ +0.3% this cycle",
    help: "Percentage of organic carbon in the soil. More carbon means greater fertility and better water retention.",
  },
  "kpi-co2": {
    label: "CO₂ sequestered",
    subtext: "Estimated capture",
    help: "Tonnes of CO₂ per hectare stored in the soil, estimated from SOC, bulk density, and depth.",
  },
  "kpi-mycorrhiza": {
    label: "Mycorrhizal networks",
    subtext: "Active fungal network",
    help: "Active mycorrhizal fungal networks connect roots and help plants absorb water and nutrients.",
  },
  "kpi-ndvi": {
    label: "NDVI",
    subtext: "satellite vegetation vigour",
    help: "Average farm vegetation index in the latest cloud-free Sentinel-2 scene. High green values indicate healthy crops; brown values indicate bare soil or stress.",
  },
  "kpi-ndmi": {
    label: "NDMI",
    subtext: "vegetation moisture",
    help: "Normalized Difference Moisture Index. Measures water content in vegetation. Higher values mean more moisture; below 0.05 may indicate water stress.",
  },
  "kpi-bsi": {
    label: "BSI",
    subtext: "bare soil",
    help: "Bare Soil Index. Higher values indicate more uncovered soil and potential erosion or degradation. It complements vegetation cover.",
  },
} as const;
