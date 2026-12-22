export function formatCropMetric(value: number | null | undefined): string {
  return value == null ? "—" : String(value);
}

export function formatCropMoisture(
  value: number | null | undefined,
): string {
  return value == null ? "—" : `${value}%`;
}
