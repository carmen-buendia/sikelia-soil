import { EngineOutput } from "@isola-node/rule-engine";
import { EngineContext, EngineEvidence } from "./rule-engine.types";
import { CropObservation } from "./crop-system.types";

export interface FieldLearningMeta {
  /** Número de registros activos del cuaderno de campo (bioindicadores) */
  bioindicatorCount: number;
  /** Ciclos de validación/ajuste de pesos completados en esta parcela */
  calibratedCycles: number;
  /** Fecha ISO de la última observación de campo */
  lastObservationAt?: string | null;
}
export interface SystemStatusCardProps {
  output: EngineOutput;
  context: EngineContext;
  evidence?: EngineEvidence;
  learningMeta?: FieldLearningMeta;
}

export interface WhyPanelProps {
  output: EngineOutput;
}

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
