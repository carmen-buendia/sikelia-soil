import { es } from "./es";
import { en } from "./en";
import { it } from "./it";
import { DEFAULT_LOCALE, type LocaleKey } from "../types/locale.types";
import type { Widen } from "./locale-shape";

export type Locale = Widen<typeof es, "art">;

export const locales: Record<LocaleKey, Locale> = { es, en, it };

export function getLocale(key: LocaleKey = DEFAULT_LOCALE): Locale {
  return locales[key] ?? locales[DEFAULT_LOCALE];
}

export { es, en, it };
export type { LocaleKey };
export {
  DEFAULT_LOCALE,
  isLocaleKey,
  LOCALE_KEYS,
  LOCALE_LABELS,
} from "../types/locale.types";
