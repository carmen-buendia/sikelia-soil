import { headers } from "next/headers";
import {
  DEFAULT_LOCALE,
  isLocaleKey,
  type LocaleKey,
} from "@sikelia-soil/core";

export async function getRequestLocale(): Promise<LocaleKey> {
  const locale = (await headers()).get("x-locale");
  return locale && isLocaleKey(locale) ? locale : DEFAULT_LOCALE;
}
