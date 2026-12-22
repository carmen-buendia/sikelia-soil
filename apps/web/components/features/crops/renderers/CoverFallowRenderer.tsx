// apps/web/components/features/crops/renderers/CoverFallowRenderer.tsx
"use client";

import { useState } from "react";
import { RotateCcw, Leaf, Plus, Edit2 } from "lucide-react";
import { SoilChart, SOIL_COLORS } from "@/components/features/shared";
import { DataCard, Button } from "@sikelia-soil/ui";
import type { CropSystem } from "@sikelia-soil/core";
import { useTranslations } from "@/i18n/LocaleProvider";

const COVER_STATUS_CONFIG: Record<string, { key: string; style: string }> = {
  "High density": {
    key: "highDensity",
    style: "bg-chloro/10 border-chloro/20 text-chloro",
  },
  Emergence: {
    key: "emergence",
    style: "bg-chloro/10 border-chloro/20 text-chloro",
  },
  Senescence: {
    key: "senescence",
    style: "bg-solar/10 border-solar/20 text-solar",
  },
};

const FALLBACK_STATUS_STYLE = "bg-solar/10 border-solar/20 text-solar";

export function CoverFallowRenderer({ system }: { system: CropSystem }) {
  const locale = useTranslations();
  const coverFallowContent = locale.content.cropsPage.coverFallow;
  const sharedContent = locale.content.cropsPage.shared;
  const [isEditingRotation, setIsEditingRotation] = useState(false);

  const subCrops = system.subCrops ?? [];
  const fallowSeries = system.series?.find((s) => s.key === "rotation");

  return (
    <div className="space-y-6">
      {/* 1. COVER CROPS SECTION */}
      <section>
        <div className="flex items-center justify-between border-b border-ink/20 pb-2 mb-4">
          <h3 className="text-xl font-serif font-bold text-ink flex items-center gap-2">
            <Leaf className="w-5 h-5 text-chloro" />
            {coverFallowContent.coverTitle}
          </h3>
          <Button
            variant="bare"
            size="none"
            className="!rounded-none hover:scale-100 text-xs font-mono uppercase tracking-widest font-bold text-chloro hover:text-ink flex items-center gap-1"
            icon={<Plus className="w-4 h-4" />}
          >
            {coverFallowContent.addCover}
          </Button>
        </div>

        {subCrops.length === 0 ? (
          <DataCard className="p-8 text-center border-dashed border-ink/20 mb-6">
            <p className="font-mono text-sm text-ink/50">
              {coverFallowContent.noData}
            </p>
          </DataCard>
        ) : (
          <>
            {/* Chart: Cover vs Biomass vs Nitrogen */}
            <DataCard className="p-6 mb-6">
              <h4 className="font-serif font-bold text-ink mb-4">
                {coverFallowContent.comparatorTitle}
              </h4>
              <SoilChart
                type="column"
                categories={subCrops.map((c) => c.name)}
                series={[
                  {
                    name: coverFallowContent.series.cover,
                    data: subCrops.map((c) => c.water ?? null),
                    color: SOIL_COLORS.chloro,
                  },
                  {
                    name: coverFallowContent.series.biomass,
                    data: subCrops.map((c) => c.residue ?? null),
                    color: SOIL_COLORS.solar,
                  },
                  {
                    name: coverFallowContent.series.nitrogen,
                    data: subCrops.map((c) => c.extraction ?? null),
                    color: SOIL_COLORS.ink,
                  },
                ]}
                yAxisLabel={sharedContent.yAxisValue}
                height={320}
                legend
              />
            </DataCard>

            {/* Table: Cover species details */}
            <DataCard className="p-0 overflow-x-auto">
              <div className="min-w-[850px] w-full">
                <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1.5fr_1.5fr] gap-2 p-3 bg-paper/50 border-b border-ink/10 font-mono text-[10px] uppercase tracking-wider text-ink/60 font-bold">
                  {coverFallowContent.tableHeaders.map((h, i) => (
                    <span key={i} className="whitespace-nowrap">
                      {h}
                    </span>
                  ))}
                </div>
                {subCrops.map((crop) => {
                  const statusCfg = COVER_STATUS_CONFIG[crop.stage ?? ""];
                  const statusLabel = statusCfg
                    ? coverFallowContent.statusLabels[
                        statusCfg.key as
                          | "highDensity"
                          | "emergence"
                          | "senescence"
                      ]
                    : (crop.stage ?? "—");
                  const statusStyle = statusCfg?.style ?? FALLBACK_STATUS_STYLE;

                  return (
                    <div
                      key={crop.id}
                      className="grid grid-cols-[2fr_1fr_1fr_1fr_1.5fr_1.5fr] gap-2 p-3 border-t border-ink/10 text-sm items-center hover:bg-paper/30 transition-colors"
                    >
                      <span className="flex items-center gap-2 font-serif font-bold text-ink whitespace-nowrap">
                        <span className="text-lg">{crop.icon}</span> {crop.name}
                      </span>
                      <span className="font-mono text-ink/70 whitespace-nowrap">
                        {crop.water != null ? `${crop.water}%` : "—"}
                      </span>
                      <span className="font-mono text-ink/70 whitespace-nowrap">
                        {crop.residue != null ? `${crop.residue} t/ha` : "—"}
                      </span>
                      <span className="font-mono text-chloro font-bold whitespace-nowrap">
                        {crop.extraction != null
                          ? `${crop.extraction} kg/ha`
                          : "—"}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink/50 whitespace-nowrap">
                        {crop.season ?? "—"}
                      </span>
                      <span
                        className={`font-mono text-[10px] px-2 py-0.5 border uppercase tracking-wider font-bold whitespace-nowrap text-center ${statusStyle}`}
                      >
                        {statusLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </DataCard>
          </>
        )}
      </section>

      {/* 2. FALLOW LAND SECTION */}
      <section>
        <div className="flex items-center justify-between border-b border-ink/20 pb-2 mb-4">
          <h3 className="text-xl font-serif font-bold text-ink flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-ink/60" />
            {coverFallowContent.fallowTitle}
          </h3>
          <Button
            variant="bare"
            size="none"
            onClick={() => setIsEditingRotation(!isEditingRotation)}
            className="!rounded-none hover:scale-100 text-xs font-mono uppercase tracking-widest font-bold text-solar hover:text-ink flex items-center gap-1"
            icon={<Edit2 className="w-4 h-4" />}
          >
            {isEditingRotation
              ? coverFallowContent.cancelEdit
              : coverFallowContent.editRotation}
          </Button>
        </div>

        {isEditingRotation && (
          <DataCard className="p-6 mb-6 border-solar/30 bg-solar/5">
            <h4 className="font-serif font-bold text-ink mb-4 text-sm">
              {coverFallowContent.editRotationTitle}
            </h4>
            <p className="text-sm text-ink/70 mb-4">
              {coverFallowContent.editRotationDesc}
            </p>
            <Button variant="cta" className="text-xs">
              {coverFallowContent.saveRotation}
            </Button>
          </DataCard>
        )}

        {fallowSeries && (
          <DataCard className="p-6">
            <h4 className="font-serif font-bold text-ink mb-4">
              {coverFallowContent.rotationTitle}
            </h4>
            <SoilChart
              type="bar"
              categories={fallowSeries.categories ?? []}
              series={[
                {
                  name: coverFallowContent.rotationLabel,
                  data: fallowSeries.data,
                  color: SOIL_COLORS.chloro,
                },
              ]}
              yAxisLabel={sharedContent.yAxisProgress}
              yAxisUnit="%"
              height={280}
              legend={false}
            />
          </DataCard>
        )}
      </section>
    </div>
  );
}
