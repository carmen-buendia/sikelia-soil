// apps/web/components/features/soil-health/tabs/SoilHealthSummary.tsx
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SymbiosisCard } from "@/components/features/shared";
import type { CropSystem } from "@sikelia-soil/core";
import { DataCard } from "@sikelia-soil/ui";
import { useTranslations } from "@/i18n/LocaleProvider";

function averageMetric(values: Array<number | undefined>) {
  const measured = values.filter(
    (value): value is number =>
      typeof value === "number" && Number.isFinite(value),
  );
  return measured.length
    ? Math.round(measured.reduce((sum, value) => sum + value, 0) / measured.length)
    : null;
}

export function SoilHealthSummary({ systems }: { systems: CropSystem[] }) {
  const summaryContent = useTranslations().content.soilHealthTabs.summary;
  const totalSystems = systems.length;

  if (totalSystems === 0) {
    return (
      <DataCard className="p-12 text-center border-dashed border-ink/20">
        <p className="font-mono text-sm text-ink/50">{summaryContent.empty}</p>
      </DataCard>
    );
  }

  const avgAmf = averageMetric(systems.map((system) => system.metrics.amf));

  return (
    <div className="space-y-8">
      <DataCard className="p-6">
        <h2 className="text-xl font-serif font-bold text-ink mb-2">
          {summaryContent.title}
        </h2>
        <p className="font-sans text-sm text-ink/70">
          {summaryContent.description}
        </p>
      </DataCard>

      <div className="grid md:grid-cols-3 gap-4">
        <DataCard className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink/60 mb-1">
            {summaryContent.avgColonisation}
          </p>
          <p className="font-mono text-3xl font-bold text-ink">
            {avgAmf === null ? "—" : `${avgAmf}%`}
          </p>
          <p className="font-sans text-xs text-ink/50 mt-1">
            {summaryContent.inCrops.replace("{count}", String(totalSystems))}
          </p>
        </DataCard>

        <DataCard className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink/60 mb-1">
            {summaryContent.leadReduction}
          </p>
          <p className="font-mono text-3xl font-bold text-chloro">
            —
          </p>
          <p className="font-sans text-xs text-ink/50 mt-1">
            {summaryContent.noLeadData}
          </p>
        </DataCard>

        <DataCard className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink/60 mb-1">
            {summaryContent.hydroReduction}
          </p>
          <p className="font-mono text-3xl font-bold text-chloro">
            —
          </p>
          <p className="font-sans text-xs text-ink/50 mt-1">
            {summaryContent.noHydroData}
          </p>
        </DataCard>
      </div>

      <SymbiosisCard />

      <div className="grid md:grid-cols-3 gap-4">
        <Link href="#" className="group">
          <DataCard className="p-4 h-full hover:bg-paper transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">♻️</span>
              <ArrowRight className="w-4 h-4 text-ink/40 group-hover:text-solar transition-colors" />
            </div>
            <p className="font-serif font-bold text-ink text-sm">
              {summaryContent.goToRemediation}
            </p>
            <p className="font-sans text-xs text-ink/60 mt-1">
              {summaryContent.goToRemediationDesc}
            </p>
          </DataCard>
        </Link>

        <Link href="#" className="group">
          <DataCard className="p-4 h-full hover:bg-paper transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">🔬</span>
              <ArrowRight className="w-4 h-4 text-ink/40 group-hover:text-solar transition-colors" />
            </div>
            <p className="font-serif font-bold text-ink text-sm">
              {summaryContent.goToNetworks}
            </p>
            <p className="font-sans text-xs text-ink/60 mt-1">
              {summaryContent.goToNetworksDesc.replace(
                "{count}",
                String(totalSystems),
              )}
            </p>
          </DataCard>
        </Link>

        <Link href="#" className="group">
          <DataCard className="p-4 h-full hover:bg-paper transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">🍄</span>
              <ArrowRight className="w-4 h-4 text-ink/40 group-hover:text-solar transition-colors" />
            </div>
            <p className="font-serif font-bold text-ink text-sm">
              {summaryContent.goToBioindicators}
            </p>
            <p className="font-sans text-xs text-ink/60 mt-1">
              {summaryContent.goToBioindicatorsDesc}
            </p>
          </DataCard>
        </Link>
      </div>
    </div>
  );
}
