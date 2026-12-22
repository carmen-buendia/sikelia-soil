export type ConfigurationTabId =
  | "general"
  | "farm"
  | "alerts"
  | "sensors"
  | "account";

export interface StoredSettings {
  darkMode: boolean;
  autoRefresh: boolean;
  refreshInterval: string;
  emailAlerts: boolean;
  pushAlerts: boolean;
}
