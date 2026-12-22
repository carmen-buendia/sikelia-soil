import type { DashboardTabDefinition } from "@/types/dashboard.types";
import {
  SummaryTab,
  SatelliteTab,
  TelemetryTab,
  ZonesTab,
} from "./components/tabs";

export const DASHBOARD_TABS: readonly DashboardTabDefinition[] = [
  { id: "summary", icon: "🌱", content: SummaryTab },
  { id: "satellite", icon: "🛰️", content: SatelliteTab },
  { id: "telemetry", icon: "📡", content: TelemetryTab },
  { id: "zones", icon: "🌾", content: ZonesTab },
] as const;
