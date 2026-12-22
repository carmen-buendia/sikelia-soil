// apps/web/components/features/dashboard/components/tabs/ZonesTab.tsx
"use client";

import Link from "next/link";
import { ArrowRight, Trees, Satellite } from "lucide-react";
import { ZoneCard } from "../ZoneCards";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useFincaSatellite } from "@/hooks/useFincaSatellite";
import {
  ndviToStatus,
  ndmiToStatus,
  bsiToStatus,
} from "@/hooks/useSatelliteStats";
import { useLocale, useTranslations } from "@/i18n/LocaleProvider";

const SATELLITE_STATUS_COLOR = {
  healthy: "bg-[#4D9221]",
  attention: "bg-[#D9A15E]",
  alert: "bg-[#A6611A]",
} as const;


function fmt(n: number | null | undefined, digits = 0): string {
  if (n == null || Number.isNaN(n)) return "—";
  return digits > 0 ? n.toFixed(digits) : String(Math.round(n));
}

export function ZonesTab() {
  const language = useLocale();
  const locale = useTranslations();
  const actionsContent = locale.ui.actions;
  const dashboardContent = locale.ui.dashboard;
  const carbonContent = dashboardContent.carbon;
  const { zones = [], carbon, isLoading } = useDashboardData();
  const { latest, loading: satLoading } = useFincaSatellite(12);

  const ndvi = latest.NDVI;
  const ndmi = latest.NDMI;
  const bsi = latest.BSI;

  const indices = [
    { key: "NDVI", point: ndvi, status: ndviToStatus(ndvi?.mean) },
    { key: "NDMI", point: ndmi, status: ndmiToStatus(ndmi?.mean) },
    { key: "BSI", point: bsi, status: bsiToStatus(bsi?.mean) },
  ];

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-serif font-bold text-ink">
            {dashboardContent?.zonesTitle ?? "Zonas"}
          </h2>
          <Link
            href="/crops"
            className="font-mono text-xs uppercase tracking-widest font-bold text-solar hover:text-ink transition-colors flex items-center gap-1"
          >
            {actionsContent?.viewCrops ?? "Ver cultivos"}{" "}
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {zones.length === 0 ? (
          <div className="bg-card border border-ink/20 p-6 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-ink/50">
              {isLoading ? "Cargando zonas…" : locale.ui.states.empty}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {zones.map((zone) => (
              <ZoneCard
                key={zone.id}
                zone={zone}
              />
            ))}
          </div>
        )}
      </div>

      <div className="space-y-6">
        {/* Datos satelitales de finca (Sentinel-2) */}
        <div className="bg-card border border-ink/20 p-5">
          <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-chloro flex items-center gap-2 mb-4 pb-2 border-b border-ink/10">
            <Satellite className="w-4 h-4" />
            Sentinel-2 · Última escena
          </h4>

          {satLoading ? (
            <div className="font-mono text-xs text-ink/50">Cargando…</div>
          ) : !ndvi && !ndmi && !bsi ? (
            <div className="font-mono text-xs text-ink/50">
              Sin escenas recientes
            </div>
          ) : (
            <div className="space-y-2 font-mono">
              {indices.map(({ key, point, status }) => (
                <div
                  key={key}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    {point && (
                      <span
                        className={`inline-block w-2 h-2 rounded-full ${SATELLITE_STATUS_COLOR[status]}`}
                        aria-hidden
                      />
                    )}
                    <span className="text-ink/60 uppercase text-[10px] tracking-wider">
                      {key}
                    </span>
                  </div>
                  <span className="font-bold text-ink">
                    {point ? point.mean.toFixed(2) : "—"}
                  </span>
                </div>
              ))}
              {ndvi?.to && (
                <div className="pt-2 border-t border-ink/10 text-[10px] text-ink/50">
                  {new Date(ndvi.to).toLocaleDateString(language, {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
              )}
            </div>
          )}

          <p className="mt-3 pt-3 border-t border-ink/10 text-[10px] text-ink/50 leading-snug">
            Valores medios sobre el polígono de la finca. El NDVI por zona
            llegará cuando cada parcela tenga su propio contorno.
          </p>
        </div>

        {/* Captura de carbono */}
        {carbon && carbonContent && (
          <div className="bg-card border border-ink/20 p-5">
            <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-chloro flex items-center gap-2 mb-4 pb-2 border-b border-ink/10">
              <Trees className="w-4 h-4" />
              {carbonContent.title}
            </h4>
            <div className="space-y-0 font-mono">
              <div className="flex justify-between items-center py-2.5 border-b border-ink/10">
                <span className="text-ink/60 uppercase text-[10px] tracking-wider">
                  {carbonContent.soc}
                </span>
                <span className="font-bold text-sm text-ink">
                  {carbon.organicCarbonPercent != null
                    ? `${carbon.organicCarbonPercent}%`
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-ink/10">
                <span className="text-ink/60 uppercase text-[10px] tracking-wider">
                  {carbonContent.bulkDensity}
                </span>
                <span className="font-bold text-sm text-ink">
                  {carbon.bulkDensity != null
                    ? `${carbon.bulkDensity} g/cm³`
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-ink/10">
                <span className="text-ink/60 uppercase text-[10px] tracking-wider">
                  {carbonContent.depth}
                </span>
                <span className="font-bold text-sm text-ink">
                  {fmt(carbon.depth)} cm
                </span>
              </div>
              <div className="flex justify-between items-center pt-3">
                <span className="text-ink/60 uppercase text-[10px] tracking-wider">
                  {carbonContent.co2}
                </span>
                <span className="font-serif text-xl font-bold text-solar">
                  {carbon.co2Sequestration != null
                    ? `${carbon.co2Sequestration} t/ha`
                    : "—"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
