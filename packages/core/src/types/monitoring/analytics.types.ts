import type { SystemTemplate } from "../agriculture/crop-system.types";

export interface AnalyticsRow {
  id: string;
  name: string;
  icon: string;
  template: SystemTemplate;
  shi: number;
  amf: number;
  glomalin: number;
  interpretation: string;
}
