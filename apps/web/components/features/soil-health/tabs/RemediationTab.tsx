// apps/web/components/features/soil-health/tabs/RemediationTab.tsx
"use client";

import { AlertTriangle, TrendingDown } from "lucide-react";
import { SoilChart, SOIL_COLORS } from "@/components/features/shared";
import type { CropSystem } from "@sikelia-soil/core";
import { DataCard } from "@sikelia-soil/ui";
import { useTranslations } from "@/i18n/LocaleProvider";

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
  const hasMeasuredContamination = [
    metrics.lead,
    metrics.cadmium,
    metrics.hydrocarbons,
  ].some((value) => typeof value === "number" && Number.isFinite(value));

  const leadLimit = metrics.leadThreshold;
  const cadmiumLimit = metrics.cadmiumThreshold;
  const hydroLimit = metrics.hydrocarbonsThreshold;

  const pctOfThreshold = [
    {
      name: remediationContent.lead,
      current:
        metrics.lead !== undefined && leadLimit !== undefined
          ? Math.round((metrics.lead / leadLimit) * 100)
          : null,
      color: SOIL_COLORS.chloro,
    },
    {
      name: remediationContent.cadmium,
      current:
        metrics.cadmium !== undefined && cadmiumLimit !== undefined
          ? Math.round((metrics.cadmium / cadmiumLimit) * 100)
          : null,
      color: SOIL_COLORS.solar,
    },
    {
      name: remediationContent.hydrocarbons,
      current:
        metrics.hydrocarbons !== undefined && hydroLimit !== undefined
          ? Math.round((metrics.hydrocarbons / hydroLimit) * 100)
          : null,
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
            {hasMeasuredContamination ? remediationContent.currentState : "—"}
          </p>
        </div>
      </DataCard>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard
          label={remediationContent.lead}
          current={metrics.lead}
          limit={leadLimit}
        />
        <MetricCard
          label={remediationContent.cadmium}
          current={metrics.cadmium}
          limit={cadmiumLimit}
        />
        <MetricCard
          label={remediationContent.hydrocarbons}
          current={metrics.hydrocarbons}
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
        {pctOfThreshold.some((point) => point.current !== null) ? (
          <SoilChart
            type="column"
            categories={pctOfThreshold.map((point) => point.name)}
            series={[
              {
                name: remediationContent.series.currentPct,
                data: pctOfThreshold.map((point) => point.current),
                color: SOIL_COLORS.chloro,
              },
              {
                name: remediationContent.series.threshold100,
                data: pctOfThreshold.map((point) =>
                  point.current === null ? null : 100,
                ),
                color: SOIL_COLORS.stone,
                type: "line",
              },
            ]}
            yAxisLabel="%"
            yAxisUnit="%"
            height={280}
            legend
          />
        ) : (
          <p className="h-[280px] flex items-center justify-center font-mono text-2xl text-ink/40">
            —
          </p>
        )}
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
  current?: number;
  limit?: number;
}) {
  const remediationContent = useTranslations().content.soilHealthTabs.remediation;
  const isMeasured = current !== undefined && Number.isFinite(current);
  const hasLimit = limit !== undefined && Number.isFinite(limit);
  const isSafe = isMeasured && hasLimit && current <= limit;
  const pct =
    isMeasured && hasLimit ? Math.round((current / limit) * 100) : null;

  return (
    <DataCard
      variant="bare"
      className="bg-card border border-ink/20 p-5 flex flex-col"
    >
      <div className="flex items-start justify-between mb-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-ink/60">
          {label}
        </span>
        {isMeasured &&
          hasLimit &&
          (isSafe ? (
            <TrendingDown className="w-4 h-4 text-chloro" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-solar" />
          ))}
      </div>
      <p
        className={`font-mono text-2xl font-bold ${isMeasured && hasLimit ? (isSafe ? "text-chloro" : "text-solar") : "text-ink"}`}
      >
        {isMeasured ? `${current} mg/kg` : "—"}
      </p>
      <p className="font-sans text-[10px] text-ink/50 mt-1">
        {hasLimit
          ? `${remediationContent.limit}: ${limit} mg/kg${pct === null ? "" : ` (${pct}%)`}`
          : "—"}
      </p>
    </DataCard>
  );
}
