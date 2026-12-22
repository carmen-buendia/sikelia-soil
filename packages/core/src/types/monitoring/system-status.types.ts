import type { CropObservation } from "../agriculture/crop-system.types";

export interface SystemObservation extends CropObservation {
  systemName: string;
  systemIcon: string;
  template: string;
}

export type ConnectionStatus = "checking" | "online" | "offline";

export interface SystemStatus {
  sensors: ConnectionStatus;
  satellite: ConnectionStatus;
}
