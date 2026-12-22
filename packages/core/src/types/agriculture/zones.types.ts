// Shared zone data types.

export type ZoneStatus = "healthy" | "attention" | "alert";

export interface ZoneData {
  id: string;
  name: string;
  icon: string;
  areaHa: number;
  soilHealth: number | null; 
  moisture: number | null; 
  organicCarbon: number | null; 
  mycorrhizae: number | null;
  status: ZoneStatus | "unknown"; 
  lastObservation: string;
}
