"use client";

import { createContext, useContext } from "react";
import { getLocale, type LocaleKey } from "@sikelia-soil/core";

const LocaleContext = createContext<LocaleKey>("es");

export function LocaleProvider({
  locale,
  children,
}: {
  locale: LocaleKey;
  children: React.ReactNode;
}) {
  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleKey {
  return useContext(LocaleContext);
}

export function useTranslations() {
  return getLocale(useLocale());
}
