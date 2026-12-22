// apps/web/components/features/crops/renderers/HerbaceousRenderer.tsx
"use client";

import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { SoilChart, SOIL_COLORS } from "@/components/features/shared";
import { DataCard } from "@sikelia-soil/ui";
import type { CropSystem } from "@sikelia-soil/core";
import { useSystemObservations } from "@/hooks/useSystemObservations";
import { useLocale, useTranslations } from "@/i18n/LocaleProvider";

const LEVEL_ICON = {
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
} as const;

const LEVEL_STYLE = {
  success: "bg-chloro/10 border-chloro/20 text-chloro",
  warning: "bg-solar/10 border-solar/20 text-solar",
  info: "bg-ink/5 border-ink/15 text-ink/70",
} as const;

function formatObservationDate(dateString: string | undefined, language: string): string {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString(language);
}

export function HerbaceousRenderer({ system }: { system: CropSystem }) {
  const language = useLocale();
  const locale = useTranslations();
  const herbaceousContent = locale.content.cropsPage.herbaceous;
  const sharedContent = locale.content.cropsPage.shared;
  const observations = useSystemObservations(system);

  const ndvi = system.series?.find((s) => s.key === "ndvi");
  const moisture = system.series?.find((s) => s.key === "moisture");

  return (
    <div className="space-y-6">
      <p className="font-mono text-[10px] uppercase tracking-widest text-ink/50">
        {herbaceousContent.role}
      </p>

      {ndvi && moisture && (
        <DataCard className="p-6">
          <h4 className="font-serif font-bold text-ink mb-4">
            {herbaceousContent.chart1Title}
          </h4>
          <SoilChart
            type="line"
            categories={moisture.categories ?? []}
            series={[
              {
                name: moisture.name,
                data: moisture.data,
                color: SOIL_COLORS.blue,
              },
              {
                name: ndvi.name,
                data: ndvi.data,
                color: SOIL_COLORS.chloro,
              },
            ]}
            yAxisLabel={sharedContent.yAxisValue}
            height={280}
            legend
          />
        </DataCard>
      )}

      <DataCard className="p-6">
        <h4 className="font-serif font-bold text-ink mb-4">
          {herbaceousContent.observationsTitle}
        </h4>
        <ul className="space-y-3">
          {observations.map((obs) => {
            const Icon = LEVEL_ICON[obs.level];
            return (
              <li
                key={obs.id}
                className={`flex items-start gap-3 p-3 border ${LEVEL_STYLE[obs.level]}`}
              >
                <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  <p className="font-sans text-sm text-ink">{obs.text}</p>
                  <p className="font-mono text-[10px] text-ink/50 mt-1 uppercase">
                    {obs.meta?.source || "—"} ·{" "}
                    {formatObservationDate(obs.meta?.date, language)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </DataCard>
    </div>
  );
}
