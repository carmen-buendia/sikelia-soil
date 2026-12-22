import type { LayerContent, SatelliteLayer } from "../es/satellite";

export const satellite: Record<SatelliteLayer, LayerContent> = {
  NDVI: {
    label: "NDVI",
    description:
      "Normalized Difference Vegetation Index. Measures vegetation vigour and cover using red (B04) and near-infrared (B08) bands.",
    watches: [
      "Vegetation cover and overall crop vigour",
      "Emergence, development, and senescence",
      "Areas under water or nutrient stress",
      "Bare soil (low values)",
    ],
    legendLabels: [
      "< 0 · Water / no vegetation",
      "0.0–0.2 · Bare soil",
      "0.2–0.3 · Sparse vegetation",
      "0.3–0.4 · Low vigour",
      "0.4–0.5 · Medium vigour",
      "0.5–0.7 · High vigour",
      "> 0.7 · Very high vigour",
    ],
    legendNote:
      "Agronomic scale configured in your Sentinel Hub evalscript. It saturates in very dense crops.",
  },
  NDI45: {
    label: "NDI45",
    description:
      "Vegetation index using the red-edge (B05) and red (B04) bands. It saturates less than NDVI in dense vegetation.",
    watches: [
      "Subtle vigour changes when NDVI is already high",
      "Dense crops where NDVI stops distinguishing variation",
      "Differences in leaf quality",
    ],
    legendNote:
      "The exact palette depends on the evalscript configured in Sentinel Hub. Read the scale from low to high.",
  },
  NDWI: {
    label: "NDWI",
    description:
      "Normalized Difference Water Index. Measures water content in vegetation and surface water (B03 and B08).",
    watches: [
      "Vegetation moisture",
      "Waterlogging and runoff",
      "Areas with excess or insufficient irrigation",
    ],
    legendNote:
      "Higher values indicate more water. The exact palette depends on the Sentinel Hub evalscript.",
  },
  RE_NDWI: {
    label: "RE_NDWI",
    description:
      "NDWI with a red-edge band. Better distinguishes water from buildings and soil in heterogeneous areas.",
    watches: [
      "Crop moisture with less confusion from soil and buildings",
      "Recently irrigated areas",
    ],
    legendNote:
      "Higher values indicate more water. The exact palette depends on the Sentinel Hub evalscript.",
  },
  RED_EDGE_NDVI: {
    label: "Red-Edge NDVI",
    description:
      "NDVI using a red-edge band. More sensitive to chlorophyll and nitrogen content than classic NDVI.",
    watches: [
      "Nutritional status (nitrogen)",
      "Chlorophyll and physiological stress",
      "Nutrient deficiencies before NDVI drops",
    ],
    legendNote:
      "Higher values indicate greater photosynthetic activity and chlorophyll. The exact palette depends on the Sentinel Hub evalscript.",
  },
  BSI: {
    label: "BSI",
    description:
      "Bare Soil Index. Measures the fraction of uncovered soil using blue (B02), red (B04), NIR (B08), and SWIR (B11) bands.",
    watches: [
      "Bare soil surface and erosion",
      "Effectiveness of cover crops and no-till",
      "Areas losing vegetation cover",
    ],
    legendLabels: [
      "< -0.1 · Dense vegetation",
      "-0.1–0.0 · Vegetation",
      "0.0–0.1 · Mixed / stubble",
      "0.1–0.2 · Sparse cover",
      "0.2–0.3 · Bare soil",
      "> 0.3 · Very bare / eroded soil",
    ],
    legendNote:
      "Higher values indicate more bare soil, which is less favourable for regeneration. Scale configured in your Sentinel Hub evalscript.",
  },
  NDMI: {
    label: "NDMI",
    description:
      "Normalized Difference Moisture Index. Measures water in vegetation using NIR (B08) and SWIR (B11).",
    watches: [
      "Crop water stress",
      "Leaf moisture and plant water content",
      "Response to irrigation or rainfall",
    ],
    legendLabels: [
      "< -0.2 · Very dry / severe stress",
      "-0.2–0.0 · Dry",
      "0.0–0.2 · Low moisture",
      "0.2–0.4 · Medium moisture",
      "0.4–0.6 · High moisture",
      "> 0.6 · Very wet",
    ],
    legendNote:
      "Higher values indicate more moisture in vegetation. Scale configured in your Sentinel Hub evalscript.",
  },
  TRUE_COLOR: {
    label: "True colour",
    description:
      "Natural-colour image (B04, B03, B02). A visual reference for navigating the terrain.",
    watches: ["Orientation and terrain recognition", "Clouds, shadows, and visible changes"],
  },
};
