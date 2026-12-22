export function formatWaterConsumptionPercent(
  current: number,
  limit: number,
): number {
  if (limit <= 0) return 0;
  return Math.round((current / limit) * 100);
}

export function getWaterBalancePresentation(
  current: number,
  optimal: number,
) {
  const deficit = optimal - current;
  return {
    isDeficit: deficit > 0,
    deficit,
  };
}

export function formatWateringAgo(
  hoursAgo: number | "auto",
  wateringAuto: string,
  wateringHoursAgoTemplate: string,
): string {
  if (hoursAgo === "auto") return wateringAuto;
  return wateringHoursAgoTemplate.replace("{hours}", String(hoursAgo));
}
