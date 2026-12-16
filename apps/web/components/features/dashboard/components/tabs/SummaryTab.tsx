// apps/web/components/features/dashboard/components/tabs/SummaryTab.tsx
"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Trees,
  Sprout,
  Leaf,
  AlertTriangle,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { StatsCard } from "../StatsCards";
import { SoilProfile } from "../SoilProfile";
import { MycorrhizaNetwork } from "../MycorrhizaNetwork";
import { SystemStatusCard } from "@/components/features/engine";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useTodayEngine } from "@/hooks/useTodayEngine";
import { useRecommendations } from "@/hooks/useRecommendations";
import { useFincaSatellite } from "@/hooks/useFincaSatellite";
import {
  ndviToStatus,
  ndmiToStatus,
  bsiToStatus,
  trend,
} from "@/hooks/useSatelliteStats";
import { PRIORITY_STYLES } from "@/config/recommendation.styles";
import { DASHBOARD_ICONS } from "@/config/icon-map";
import { getLocale, type DashboardKpi } from "@sicilia-soil/core";

const locale = getLocale("es");
const actionsContent = locale.ui.actions;
const dashboardContent = locale.ui.dashboard;
const kpisContent = locale.kpis;

type KpiLabel = { label?: string; subtext?: string; help?: string };

const KPI_FALLBACK: Record<string, KpiLabel> = {
  "kpi-ndvi": {
    label: "NDVI",
    subtext: "vigor satelital",
    help: "Índice de vegetación medio de la finca en la última escena Sentinel-2 sin nubes. Verde alto = cultivo sano; marrón = suelo desnudo o estrés.",
  },
  "kpi-ndmi": {
    label: "NDMI",
    subtext: "humedad vegetal",
    help: "Normalized Difference Moisture Index. Contenido de agua en la vegetación. Valores altos = más humedad; < 0,05 = posible estrés hídrico.",
  },
  "kpi-bsi": {
    label: "BSI",
    subtext: "suelo desnudo",
    help: "Bare Soil Index. Valores altos indican más suelo sin cobertura (erosión, degradación). Complemento inverso de la cobertura vegetal.",
  },
};

const kpiLabelMap: Record<string, KpiLabel> = kpisContent as unknown as Record<
  string,
  KpiLabel
>;

function getKpiLabels(id: string | undefined): KpiLabel {
  if (!id) return {};
  return kpiLabelMap[id] ?? KPI_FALLBACK[id] ?? { label: id };
}

const iconMap: Record<string, LucideIcon> =
  DASHBOARD_ICONS as unknown as Record<string, LucideIcon>;

function getIcon(name: string | undefined): LucideIcon {
  if (!name) return Leaf;
  return iconMap[name] ?? Leaf;
}

function formatSceneDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function SummaryTab() {
  const { kpis, carbon } = useDashboardData();
  const {
    output: engine,
    context: engineContext,
    evidence: engineEvidence,
  } = useTodayEngine();
  const recommendations = useRecommendations();

  const { latest, previous, loading: satLoading } = useFincaSatellite(12);

  const ndviLatest = latest.NDVI;
  const ndmiLatest = latest.NDMI;
  const bsiLatest = latest.BSI;

  const ndviStatus = ndviToStatus(ndviLatest?.mean);
  const ndmiStatus = ndmiToStatus(ndmiLatest?.mean);
  const bsiStatus = bsiToStatus(bsiLatest?.mean);

  const ndviTrend = trend(ndviLatest, previous.NDVI);
  const ndmiTrend = trend(ndmiLatest, previous.NDMI);
  const bsiTrend = trend(bsiLatest, previous.BSI);

  const byId = (id: string): DashboardKpi | undefined =>
    kpis.find((k) => k.id === id);

  const ndviKpi: DashboardKpi = {
    id: "kpi-ndvi",
    value: ndviLatest ? ndviLatest.mean.toFixed(2) : "—",
    icon: "leaf",
  };
  const ndmiKpi: DashboardKpi = {
    id: "kpi-ndmi",
    value: ndmiLatest ? ndmiLatest.mean.toFixed(2) : "—",
    icon: "droplet",
  };
  const bsiKpi: DashboardKpi = {
    id: "kpi-bsi",
    value: bsiLatest ? bsiLatest.mean.toFixed(2) : "—",
    icon: "leaf",
  };

  const allKpis: DashboardKpi[] = [
    byId("kpi-soil-health") ?? {
      id: "kpi-soil-health",
      value: "—",
      icon: "leaf",
    },
    ndviKpi,
    ndmiKpi,
    bsiKpi,
    byId("kpi-soil-moisture") ?? {
      id: "kpi-soil-moisture",
      value: "—",
      icon: "droplet",
    },
    byId("kpi-organic-carbon") ?? {
      id: "kpi-organic-carbon",
      value: "—",
      icon: "leaf",
    },
  ];

  const getKpiNumber = (id: string): number | null => {
    const raw = kpis.find((k) => k.id === id)?.value ?? "";
    if (!raw || raw === "—") return null;
    const first = raw
      .split("/")[0]
      .replace(/[^0-9.,-]/g, "")
      .replace(",", ".");
    if (!first) return null;
    const n = parseFloat(first);
    return isNaN(n) ? null : n;
  };

  const soilHealth = getKpiNumber("kpi-soil-health");
  const moisture = getKpiNumber("kpi-soil-moisture");
  const mycorrhizae = getKpiNumber("kpi-mycorrhiza");

  const topAlerts = useMemo(
    () =>
      recommendations
        .filter((r) => r.priority === "urgent" || r.priority === "high")
        .slice(0, 3),
    [recommendations],
  );

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="bg-card border border-ink/20">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-x divide-y md:divide-y-0 divide-ink/10">
          {allKpis.map((kpi) => {
            const Icon = getIcon(kpi.icon);
            const kpiLabels = getKpiLabels(kpi.id);

            const isNdvi = kpi.id === "kpi-ndvi";
            const isNdmi = kpi.id === "kpi-ndmi";
            const isBsi = kpi.id === "kpi-bsi";
            const isSatellite = isNdvi || isNdmi || isBsi;
            const isEmpty = kpi.value === "—";

            const satelliteLatest = isNdvi
              ? ndviLatest
              : isNdmi
                ? ndmiLatest
                : isBsi
                  ? bsiLatest
                  : null;

            let subtext: string | undefined;
            if (satelliteLatest) {
              subtext = `mín ${satelliteLatest.min.toFixed(2)} · máx ${satelliteLatest.max.toFixed(2)} · ${formatSceneDate(satelliteLatest.to)}`;
            } else if (isSatellite) {
              subtext = satLoading ? undefined : "sin escenas recientes";
            } else if (isEmpty) {
              subtext = "pendiente sensor / muestra";
            } else {
              subtext = kpiLabels.subtext;
            }

            const status = isNdvi
              ? ndviStatus
              : isNdmi
                ? ndmiStatus
                : isBsi
                  ? bsiStatus
                  : undefined;

            const trendValue = isNdvi
              ? ndviTrend
              : isNdmi
                ? ndmiTrend
                : isBsi
                  ? bsiTrend
                  : null;

            return (
              <StatsCard
                key={kpi.id}
                value={kpi.value}
                label={kpiLabels.label ?? kpi.id ?? "Indicador"}
                icon={<Icon className="w-5 h-5" />}
                subtext={subtext}
                help={kpiLabels.help}
                loading={isSatellite ? satLoading : undefined}
                status={status}
                trend={trendValue ?? undefined}
              />
            );
          })}
        </div>
      </div>

      {/* Hero visual del suelo vivo */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card border border-ink/20 overflow-hidden">
          <div className="p-4 border-b border-ink/10 bg-paper/30 flex justify-between items-center">
            <h2 className="text-lg font-serif font-bold text-ink flex items-center gap-2">
              <Sprout className="w-4 h-4 text-chloro" />
              Sección del Suelo
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-widest text-ink/50">
              0–{carbon.depth} cm
            </span>
          </div>
          <SoilProfile
            organicCarbon={carbon.organicCarbonPercent}
            moisture={moisture}
            mycorrhizae={mycorrhizae}
            depth={carbon.depth}
          />
        </div>

        <div className="bg-card border border-ink/20 overflow-hidden">
          <div className="p-4 border-b border-ink/10 bg-paper/30 flex justify-between items-center">
            <h2 className="text-lg font-serif font-bold text-ink flex items-center gap-2">
              <Leaf className="w-4 h-4 text-chloro" />
              Red Viva
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-widest text-ink/50">
              {mycorrhizae != null
                ? `${Math.round(mycorrhizae)} nodos activos`
                : "sin datos de micorrizas"}
            </span>
          </div>
          <MycorrhizaNetwork
            soilHealth={soilHealth}
            organicCarbon={carbon.organicCarbonPercent}
            moisture={moisture}
            mycorrhizae={mycorrhizae}
          />
        </div>
      </div>

      {/* Engine + Alerts + Carbon */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SystemStatusCard
            output={engine}
            context={engineContext}
            evidence={engineEvidence}
          />
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-serif font-bold text-ink flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-solar" />
                {dashboardContent.alertsTitle}
              </h2>
              <Link
                href="/engine"
                className="font-mono text-xs uppercase tracking-widest font-bold text-solar hover:text-ink transition-colors flex items-center gap-1"
              >
                {actionsContent.viewAll} <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {topAlerts.length === 0 ? (
                <div className="bg-card border border-ink/20 p-6 text-center">
                  <p className="font-mono text-xs uppercase tracking-widest text-chloro font-bold">
                    {dashboardContent.alertsEmpty}
                  </p>
                </div>
              ) : (
                topAlerts.map((alert) => {
                  const style = PRIORITY_STYLES[alert.priority];
                  return (
                    <Link
                      key={alert.id}
                      href="/engine"
                      className="block bg-card border border-ink/20 hover:bg-paper transition-colors p-4"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-xl">{alert.icon ?? "⚠️"}</span>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`font-mono text-[10px] font-bold ${style.text} uppercase tracking-widest`}
                          >
                            {style.label}
                          </p>
                          <p className="font-serif text-base font-bold text-ink mt-1">
                            {alert.title}
                          </p>
                          <p className="font-mono text-xs text-ink/60 mt-1">
                            {alert.zoneName}
                          </p>
                        </div>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-card border border-ink/20 p-5">
            <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-chloro flex items-center gap-2 mb-4 pb-2 border-b border-ink/10">
              <Trees className="w-4 h-4" />
              {dashboardContent.carbon.title}
            </h4>
            <div className="space-y-0 font-mono">
              <div className="flex justify-between items-center py-2.5 border-b border-ink/10">
                <span className="text-ink/60 uppercase text-[10px] tracking-wider">
                  {dashboardContent.carbon.soc}
                </span>
                <span className="font-bold text-sm text-ink">
                  {carbon.organicCarbonPercent != null
                    ? `${carbon.organicCarbonPercent}%`
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-ink/10">
                <span className="text-ink/60 uppercase text-[10px] tracking-wider">
                  {dashboardContent.carbon.bulkDensity}
                </span>
                <span className="font-bold text-sm text-ink">
                  {carbon.bulkDensity != null
                    ? `${carbon.bulkDensity} g/cm³`
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-ink/10">
                <span className="text-ink/60 uppercase text-[10px] tracking-wider">
                  {dashboardContent.carbon.depth}
                </span>
                <span className="font-bold text-sm text-ink">
                  {carbon.depth} cm
                </span>
              </div>
              <div className="flex justify-between items-center pt-3">
                <span className="text-ink/60 uppercase text-[10px] tracking-wider">
                  {dashboardContent.carbon.co2}
                </span>
                <span className="font-serif text-xl font-bold text-solar">
                  {carbon.co2Sequestration != null
                    ? `${carbon.co2Sequestration} t/ha`
                    : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
