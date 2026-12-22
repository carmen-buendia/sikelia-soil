import type { ComponentType } from "react";

export type DashboardTabId =
  | "summary"
  | "satellite"
  | "telemetry"
  | "zones";

export interface DashboardTabDefinition {
  id: DashboardTabId;
  icon: string;
  content: ComponentType;
}
