import type { SystemTemplate } from "../agriculture/crop-system.types";

export interface AnalyticsRow {
  id: string;
  name: string;
  icon: string;
  template: SystemTemplate;
  shi: number | null;
  amf: number | null;
  glomalin: number | null;
  interpretation: string;
}
