"use client";

import { usePathname, useRouter } from "next/navigation";
import { isLocaleKey, LOCALE_LABELS, LOCALE_KEYS } from "@sikelia-soil/core";
import { ChevronDown, Languages } from "lucide-react";
import { useLocale, useTranslations } from "@/i18n/LocaleProvider";

export function LanguageSwitcher() {
  const locale = useLocale();
  const label = useTranslations().ui.configuration.general.languageTitle;
  const pathname = usePathname();
  const router = useRouter();

  function changeLocale(value: string) {
    if (!isLocaleKey(value) || value === locale) return;
    const nextLocale = value;
    const localePrefix = new RegExp(`^/(${LOCALE_KEYS.join("|")})(?=/|$)`);
    const localizedPath = pathname.replace(localePrefix, `/${nextLocale}`);
    router.replace(`${localizedPath}${window.location.search}`);
  }

  return (
    <label className="relative inline-flex h-9 items-center gap-2 rounded-full border border-ink/15 bg-card px-3 text-ink shadow-sm transition-colors hover:border-ink/30 hover:bg-paper focus-within:ring-2 focus-within:ring-chloro/30">
      <Languages className="h-4 w-4 text-chloro" aria-hidden="true" />
      <span className="font-mono text-[10px] font-bold uppercase tracking-wider">
        <span className="sm:hidden">{locale.toUpperCase()}</span>
        <span className="hidden sm:inline">{LOCALE_LABELS[locale]}</span>
      </span>
      <ChevronDown
        className="h-3.5 w-3.5 text-ink/50"
        aria-hidden="true"
      />
      <select
        aria-label={label}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        value={locale}
        onChange={(event) => changeLocale(event.target.value)}
      >
        {LOCALE_KEYS.map((key) => (
          <option key={key} value={key}>
            {LOCALE_LABELS[key]}
          </option>
        ))}
      </select>
    </label>
  );
}
