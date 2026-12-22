// apps/web/app/(app)/configuration/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  Droplets,
  RefreshCw,
  Settings,
  Wifi,
  Globe,
  User,
  Lock,
  Monitor,
  Save,
  Check,
  MapPin,
} from "lucide-react";
import { Button, DataCard } from "@sikelia-soil/ui";
import {
  ConfigurationToggle,
  FarmBoundarySettings,
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
  loadStoredSettings,
} from "@/components/features/configuration";
import type {
  ConfigurationTabId,
  StoredSettings,
} from "@/components/features/configuration/configuration.types";
import { useTranslations } from "@/i18n/LocaleProvider";

export default function ConfigurationPage() {
  const configContent = useTranslations().ui.configuration;
  const [activeTab, setActiveTab] =
    useState<ConfigurationTabId>("general");

  const [darkMode, setDarkMode] = useState(DEFAULT_SETTINGS.darkMode);
  const [autoRefresh, setAutoRefresh] = useState(DEFAULT_SETTINGS.autoRefresh);
  const [refreshInterval, setRefreshInterval] = useState(
    DEFAULT_SETTINGS.refreshInterval,
  );
  const [emailAlerts, setEmailAlerts] = useState(DEFAULT_SETTINGS.emailAlerts);
  const [pushAlerts, setPushAlerts] = useState(DEFAULT_SETTINGS.pushAlerts);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const stored = loadStoredSettings();
    queueMicrotask(() => {
      setDarkMode(stored.darkMode);
      setAutoRefresh(stored.autoRefresh);
      setRefreshInterval(stored.refreshInterval);
      setEmailAlerts(stored.emailAlerts);
      setPushAlerts(stored.pushAlerts);
    });
  }, []);

  const handleSave = () => {
    const settings: StoredSettings = {
      darkMode,
      autoRefresh,
      refreshInterval,
      emailAlerts,
      pushAlerts,
    };
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const tabs = [
    { id: "general", label: configContent.tabs.general, icon: Settings },
    { id: "farm", label: configContent.farmTab, icon: MapPin },
    { id: "alerts", label: configContent.tabs.alerts, icon: Bell },
    { id: "sensors", label: configContent.tabs.sensors, icon: Wifi },
    { id: "account", label: configContent.tabs.account, icon: User },
  ] as const;

  return (
    <div className="min-h-screen p-4 md:p-8 pt-24 bg-paper text-ink">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            href="/dashboard"
            LinkComponent={Link}
            prefetch={false}
            variant="bare"
            size="none"
            className="!rounded-none hover:scale-100 p-2 text-ink/60 hover:text-ink hover:bg-ink/5 transition-colors"
            aria-label={configContent.backToDashboard}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-ink flex items-center gap-3">
              <Settings className="w-6 h-6 text-chloro" />
              {configContent.title}
            </h1>
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink/50 mt-1">
              {configContent.subtitle}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-ink/20 pb-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Button
                key={tab.id}
                variant="bare"
                size="none"
                onClick={() => setActiveTab(tab.id)}
                className={`!rounded-none hover:scale-100 flex items-center gap-2 px-4 py-2 font-mono text-xs uppercase tracking-widest font-bold transition-colors ${
                  active
                    ? "bg-ink text-paper"
                    : "text-ink/60 hover:text-ink hover:bg-ink/5"
                }`}
                icon={<tab.icon className="w-4 h-4" />}
              >
                {tab.label}
              </Button>
            );
          })}
        </div>

        {/* Tab: General */}
        {activeTab === "general" && (
          <div className="space-y-6">
            <DataCard className="p-6">
              <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
                <Monitor className="w-5 h-5 text-chloro" />
                {configContent.general.appearanceTitle}
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-ink">
                    {configContent.general.darkMode}
                  </p>
                  <p className="text-sm text-ink/60">
                    {configContent.general.darkModeDesc}
                  </p>
                </div>
                <ConfigurationToggle
                  checked={darkMode}
                  onChange={() => setDarkMode(!darkMode)}
                  label={configContent.general.darkMode}
                />
              </div>
            </DataCard>

            <DataCard className="p-6">
              <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-chloro" />
                {configContent.general.dataTitle}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-ink">
                      {configContent.general.autoRefresh}
                    </p>
                    <p className="text-sm text-ink/60">
                      {configContent.general.autoRefreshDesc}
                    </p>
                  </div>
                  <ConfigurationToggle
                    checked={autoRefresh}
                    onChange={() => setAutoRefresh(!autoRefresh)}
                    label={configContent.general.autoRefresh}
                  />
                </div>

                {autoRefresh && (
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-2">
                      {configContent.general.interval}
                    </label>
                    <select
                      value={refreshInterval}
                      onChange={(e) => setRefreshInterval(e.target.value)}
                      className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink"
                    >
                      <option value="15">
                        {configContent.general.interval15}
                      </option>
                      <option value="30">
                        {configContent.general.interval30}
                      </option>
                      <option value="60">
                        {configContent.general.interval60}
                      </option>
                      <option value="300">
                        {configContent.general.interval300}
                      </option>
                    </select>
                  </div>
                )}
              </div>
            </DataCard>

            <DataCard className="p-6">
              <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
                <Globe className="w-5 h-5 text-chloro" />
                {configContent.general.languageTitle}
              </h3>
              <select className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink">
                <option value="es">{configContent.languages.es}</option>
                <option value="it">{configContent.languages.it}</option>
                <option value="en">{configContent.languages.en}</option>
              </select>
            </DataCard>

            <Button
              onClick={handleSave}
              variant="cta"
              className="w-full px-8 py-3 font-mono text-xs uppercase tracking-widest font-bold transition-colors"
              icon={
                isSaved ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Save className="w-4 h-4" />
                )
              }
            >
              {isSaved ? configContent.saved : configContent.general.save}
            </Button>
          </div>
        )}

        {activeTab === "farm" && <FarmBoundarySettings />}

        {/* Tab: Alertas */}
        {activeTab === "alerts" && (
          <div className="space-y-6">
            <DataCard className="p-6">
              <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5 text-chloro" />
                {configContent.alerts.notificationsTitle}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-ink">
                      {configContent.alerts.push}
                    </p>
                    <p className="text-sm text-ink/60">
                      {configContent.alerts.pushDesc}
                    </p>
                  </div>
                  <ConfigurationToggle
                    checked={pushAlerts}
                    onChange={() => setPushAlerts(!pushAlerts)}
                    label={configContent.alerts.push}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-ink">
                      {configContent.alerts.email}
                    </p>
                    <p className="text-sm text-ink/60">
                      {configContent.alerts.emailDesc}
                    </p>
                  </div>
                  <ConfigurationToggle
                    checked={emailAlerts}
                    onChange={() => setEmailAlerts(!emailAlerts)}
                    label={configContent.alerts.email}
                  />
                </div>
              </div>
            </DataCard>

            <DataCard className="p-6">
              <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
                <Droplets className="w-5 h-5 text-solar" />
                {configContent.alerts.thresholdsTitle}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                    {configContent.alerts.minMoisture}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    defaultValue="50"
                    className="w-full"
                  />
                  <div className="flex justify-between font-mono text-[10px] text-ink/50 mt-1">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                    {configContent.alerts.maxTemp}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    defaultValue="35"
                    className="w-full"
                  />
                  <div className="flex justify-between font-mono text-[10px] text-ink/50 mt-1">
                    <span>0°C</span>
                    <span>35°C</span>
                    <span>50°C</span>
                  </div>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                    {configContent.alerts.minLight}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    defaultValue="40"
                    className="w-full"
                  />
                  <div className="flex justify-between font-mono text-[10px] text-ink/50 mt-1">
                    <span>0%</span>
                    <span>40%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </DataCard>

            <Button
              onClick={handleSave}
              variant="cta"
              className="w-full px-8 py-3 font-mono text-xs uppercase tracking-widest font-bold transition-colors"
              icon={
                isSaved ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Save className="w-4 h-4" />
                )
              }
            >
              {isSaved ? configContent.saved : configContent.alerts.saveThresholds}
            </Button>
          </div>
        )}

        {/* Tab: Sensores */}
        {activeTab === "sensors" && (
          <div className="space-y-6">
            <DataCard className="p-6">
              <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
                <Wifi className="w-5 h-5 text-chloro" />
                {configContent.sensors.title}
              </h3>
              <div className="p-8 text-center border border-dashed border-ink/20 bg-paper/50">
                <p className="font-mono text-sm text-ink/60">
                  {configContent.sensors.noSensors}
                </p>
              </div>
            </DataCard>

            <Button
              variant="outline"
              className="w-full px-8 py-3 border-ink/20 text-ink hover:bg-ink/5 font-mono text-xs uppercase tracking-widest font-bold transition-colors"
              icon={<RefreshCw className="w-4 h-4" />}
            >
              {configContent.sensors.retry}
            </Button>
          </div>
        )}

        {/* Tab: Cuenta */}
        {activeTab === "account" && (
          <div className="space-y-6">
            <DataCard className="p-6">
              <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-chloro" />
                {configContent.account.infoTitle}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                    {configContent.account.name}
                  </label>
                  <input
                    type="text"
                    placeholder={configContent.accountPlaceholders.name}
                    className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                    {configContent.account.email}
                  </label>
                  <input
                    type="email"
                    placeholder={configContent.accountPlaceholders.email}
                    className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                    {configContent.account.phone}
                  </label>
                  <input
                    type="tel"
                    placeholder={configContent.accountPlaceholders.phone}
                    className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                    {configContent.account.location}
                  </label>
                  <input
                    type="text"
                    placeholder={configContent.accountPlaceholders.location}
                    className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink"
                  />
                </div>
              </div>
            </DataCard>

            <DataCard className="p-6">
              <h3 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
                <Lock className="w-5 h-5 text-chloro" />
                {configContent.account.securityTitle}
              </h3>
              <Button
                variant="outline"
                className="!rounded-none hover:scale-100 w-full px-8 py-3 border-ink/20 text-ink hover:bg-ink/5 font-mono text-xs uppercase tracking-widest font-bold transition-colors"
              >
                {configContent.account.changePassword}
              </Button>
            </DataCard>

            <Button
              onClick={handleSave}
              variant="cta"
              className="w-full px-8 py-3 font-mono text-xs uppercase tracking-widest font-bold transition-colors"
              icon={
                isSaved ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Save className="w-4 h-4" />
                )
              }
            >
              {isSaved ? configContent.saved : configContent.account.save}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
