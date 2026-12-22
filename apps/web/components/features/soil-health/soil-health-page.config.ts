export type SoilHealthTabId =
  | "summary"
  | "remediation"
  | "networks"
  | "bioindicators";

export interface SoilHealthTabDefinition {
  id: SoilHealthTabId;
  icon: string;
  localeKey:
    | "summary"
    | "remediation"
    | "networks"
    | "bioindicators";
}

export const SOIL_HEALTH_TABS: readonly SoilHealthTabDefinition[] = [
  { id: "summary", icon: "🌱", localeKey: "summary" },
  { id: "remediation", icon: "♻️", localeKey: "remediation" },
  { id: "networks", icon: "🔬", localeKey: "networks" },
  { id: "bioindicators", icon: "🍄", localeKey: "bioindicators" },
] as const;
