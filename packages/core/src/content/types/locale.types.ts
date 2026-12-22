export type LocaleKey = "es" | "en" | "it";

export const LOCALE_KEYS: readonly LocaleKey[] = ["es", "en", "it"] as const;

export const DEFAULT_LOCALE: LocaleKey = "es";

export const LOCALE_LABELS: Record<LocaleKey, string> = {
  es: "Español",
  en: "English",
  it: "Italiano",
};

export function isLocaleKey(value: string): value is LocaleKey {
  return LOCALE_KEYS.some((locale) => locale === value);
}
