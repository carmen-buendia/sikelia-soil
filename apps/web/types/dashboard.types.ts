import type { ComponentType } from "react";
import type { ZoneData } from "@sikelia-soil/core";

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

export interface ZoneCardProps {
  zone: ZoneData;
}
