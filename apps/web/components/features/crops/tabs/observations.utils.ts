export function formatObservationDate(
  dateString: string | undefined = undefined,
  locale = "es",
): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(locale);
}
