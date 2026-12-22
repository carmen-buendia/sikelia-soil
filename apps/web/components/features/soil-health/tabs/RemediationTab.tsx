// apps/web/components/features/soil-health/tabs/RemediationTab.tsx
"use client";

import { AlertTriangle, TrendingDown } from "lucide-react";
import { SoilChart, SOIL_COLORS } from "@/components/features/shared";
import type { CropSystem } from "@sikelia-soil/core";
import { DataCard } from "@sikelia-soil/ui";
import { useTranslations } from "@/i18n/LocaleProvider";

const DEFAULT_THRESHOLDS = { lead: 100, cadmium: 5, hydrocarbons: 50 };

export function RemediationTab({ systems }: { systems: CropSystem[] }) {
  const remediationContent = useTranslations().content.soilHealthTabs.remediation;
  if (systems.length === 0) {
    return (
      <DataCard className="p-12 text-center border-dashed border-ink/20">
        <AlertTriangle className="w-8 h-8 text-solar mx-auto mb-3" />
        <p className="font-mono text-sm text-ink/50">
          {remediationContent.empty}
        </p>
      </DataCard>
    );
  }

  const currentSystem = systems[0];
  const metrics = currentSystem.metrics;

  const leadLimit = metrics.leadThreshold ?? DEFAULT_THRESHOLDS.lead;
  const cadmiumLimit = metrics.cadmiumThreshold ?? DEFAULT_THRESHOLDS.cadmium;
  const hydroLimit =
    metrics.hydrocarbonsThreshold ?? DEFAULT_THRESHOLDS.hydrocarbons;

  const pctOfThreshold = [
    {
      name: remediationContent.lead,
      current: Math.round(((metrics.lead ?? 0) / leadLimit) * 100),
      color: SOIL_COLORS.chloro,
    },
    {
      name: remediationContent.cadmium,
      current: Math.round(((metrics.cadmium ?? 0) / cadmiumLimit) * 100),
      color: SOIL_COLORS.solar,
    },
    {
      name: remediationContent.hydrocarbons,
      current: Math.round(((metrics.hydrocarbons ?? 0) / hydroLimit) * 100),
      color: SOIL_COLORS.stone,
    },
  ];

  return (
    <div className="space-y-6">
      <DataCard className="p-6 flex items-start gap-4">
        <div className="p-3 bg-solar/10 border border-solar/20">
          <AlertTriangle className="w-8 h-8 text-solar" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-serif font-bold text-ink mb-1">
            {remediationContent.title}
          </h3>
          <p className="font-mono text-xs uppercase tracking-wider text-ink/60 mb-3">
            {currentSystem.name} ·{" "}
            {currentSystem.region ?? remediationContent.unknownRegion}
          </p>
          <p className="font-sans text-sm text-ink/80">
            {remediationContent.currentState}
          </p>
        </div>
      </DataCard>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard
          label={remediationContent.lead}
          current={metrics.lead ?? 0}
          limit={leadLimit}
        />
        <MetricCard
          label={remediationContent.cadmium}
          current={metrics.cadmium ?? 0}
          limit={cadmiumLimit}
        />
        <MetricCard
          label={remediationContent.hydrocarbons}
          current={metrics.hydrocarbons ?? 0}
          limit={hydroLimit}
        />
      </div>

      <DataCard className="p-6">
        <h4 className="font-serif font-bold text-ink mb-1">
          {remediationContent.chart2Title}
        </h4>
        <p className="font-mono text-xs text-ink/60 mb-4">
          {remediationContent.chart2Desc}
        </p>
        <SoilChart
          type="column"
          categories={pctOfThreshold.map((p) => p.name)}
          series={[
            {
              name: remediationContent.series.currentPct,
              data: pctOfThreshold.map((p) => p.current),
              color: SOIL_COLORS.chloro,
            },
            {
              name: remediationContent.series.threshold100,
              data: pctOfThreshold.map(() => 100),
              color: SOIL_COLORS.stone,
              type: "line",
            },
          ]}
          yAxisLabel="%"
          yAxisUnit="%"
          height={280}
          legend
        />
      </DataCard>
    </div>
  );
}

function MetricCard({
  label,
  current,
  limit,
}: {
  label: string;
  current: number;
  limit: number;
}) {
  const remediationContent = useTranslations().content.soilHealthTabs.remediation;
  const isSafe = current <= limit;
  const pct = Math.round((current / limit) * 100);

  return (
    <DataCard
      variant="bare"
      className="bg-card border border-ink/20 p-5 flex flex-col"
    >
      <div className="flex items-start justify-between mb-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-ink/60">
          {label}
        </span>
        {isSafe ? (
          <TrendingDown className="w-4 h-4 text-chloro" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-solar" />
        )}
      </div>
      <p
        className={`font-mono text-2xl font-bold ${isSafe ? "text-chloro" : "text-solar"}`}
      >
        {current} mg/kg
      </p>
      <p className="font-sans text-[10px] text-ink/50 mt-1">
        {remediationContent.limit}: {limit} mg/kg ({pct}%)
      </p>
    </DataCard>
  );
}
