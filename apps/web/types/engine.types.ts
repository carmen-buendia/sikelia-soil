import type { EngineOutput } from "@isola-node/rule-engine";
import type { EngineContext, EngineEvidence } from "@sikelia-soil/core";

export interface FieldLearningMeta {
  bioindicatorCount: number;
  calibratedCycles: number;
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
