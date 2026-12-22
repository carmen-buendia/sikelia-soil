/**
 * Site configuration types.
 *
 * Describe a physical installation (the farm, its zones and sensors,
 * irrigation targets). NOT mock data, NOT runtime readings.
 *
 * These types describe physical site configuration, distinct from runtime
 * sensor readings and the domain's spatial entities.
 */

export interface ZoneConfig {
  id: string;
  sensorId: string;
  location: string;
  soilType: string;
  currentCropId?: string;
}

export interface SiteIrrigationTargets {
  min: number;
  optimal: number;
  max: number;
}

export interface SiteIrrigationConfig {
  zoneId: string;
  moistureTargets: SiteIrrigationTargets;
}

export interface SiteFarmConfig {
  name: string;
  location: string;
  zones: ZoneConfig[];
}

export interface SiteConfig {
  farm: SiteFarmConfig;
  irrigation: SiteIrrigationConfig[];
}
