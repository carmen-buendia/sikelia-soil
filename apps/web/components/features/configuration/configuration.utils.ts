import type { StoredSettings } from "@/types/configuration.types";

export const SETTINGS_STORAGE_KEY = "sikelia_settings";

export const DEFAULT_SETTINGS: StoredSettings = {
  darkMode: false,
  autoRefresh: true,
  refreshInterval: "30",
  emailAlerts: true,
  pushAlerts: false,
};

export function loadStoredSettings(): StoredSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;

  const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
  if (!raw) return DEFAULT_SETTINGS;

  try {
    const stored = JSON.parse(raw) as Partial<StoredSettings>;
    return {
      darkMode: stored.darkMode ?? DEFAULT_SETTINGS.darkMode,
      autoRefresh: stored.autoRefresh ?? DEFAULT_SETTINGS.autoRefresh,
      refreshInterval:
        stored.refreshInterval ?? DEFAULT_SETTINGS.refreshInterval,
      emailAlerts: stored.emailAlerts ?? DEFAULT_SETTINGS.emailAlerts,
      pushAlerts: stored.pushAlerts ?? DEFAULT_SETTINGS.pushAlerts,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
