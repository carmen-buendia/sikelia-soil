// apps/web/components/features/soil-health/tabs/NetworksTab.tsx
"use client";

import type { CropSystem } from "@sikelia-soil/core";
import { DataCard } from "@sikelia-soil/ui";
import { Network } from "lucide-react";
import { useTranslations } from "@/i18n/LocaleProvider";

export function NetworksTab({ systems }: { systems: CropSystem[] }) {
  const networksContent = useTranslations().content.soilHealthTabs.networks;
  const hasAmfData = systems.some(
    (system) =>
      typeof system.metrics.amf === "number" &&
      Number.isFinite(system.metrics.amf),
  );
  const hasEcmData = systems.some(
    (system) =>
      typeof system.metrics.ecm === "number" &&
      Number.isFinite(system.metrics.ecm),
  );
  const amfSystems = systems.filter((system) => (system.metrics.amf ?? 0) > 0);
  const ecmSystems = systems.filter((system) => (system.metrics.ecm ?? 0) > 0);

  if (systems.length === 0) {
    return (
      <DataCard className="p-12 text-center border-dashed border-ink/20">
        <p className="font-mono text-sm text-ink/50">{networksContent.empty}</p>
      </DataCard>
    );
  }

  return (
    <div className="space-y-8">
      <DataCard className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="text-xl font-serif font-bold text-ink mb-2">
            {networksContent.title}
          </h2>
          <p className="font-sans text-sm text-ink/70 leading-relaxed">
            {networksContent.description.replace(
              "{count}",
              String(systems.length),
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-6 font-mono text-xs uppercase tracking-wider font-bold text-ink/70 bg-paper/50 p-4 border border-ink/10">
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-chloro" />
            {networksContent.amfHosts.replace(
              "{count}",
              hasAmfData ? String(amfSystems.length) : "—",
            )}
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-solar" />
            {networksContent.ecmHosts.replace(
              "{count}",
              hasEcmData ? String(ecmSystems.length) : "—",
            )}
          </span>
        </div>
      </DataCard>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {systems.map((system) => {
          const isAMF = (system.metrics.amf ?? 0) > 0;
          const isECM = (system.metrics.ecm ?? 0) > 0;

          return (
            <DataCard key={system.id} className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-chloro/10 text-chloro border border-chloro/20">
                  <Network className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-ink">
                    {system.name}
                  </h3>
                  <p className="font-mono text-[10px] uppercase text-ink/50">
                    {system.template}
                  </p>
                </div>
              </div>
              <div className="space-y-2 font-mono text-xs text-ink/70">
                <div className="flex justify-between border-b border-ink/10 pb-1">
                  <span>{networksContent.amfColonisation}</span>
                  <span className="font-bold">
                    {typeof system.metrics.amf !== "number" ||
                    !Number.isFinite(system.metrics.amf)
                      ? "—"
                      : `${system.metrics.amf}%`}
                  </span>
                </div>
                <div className="flex justify-between border-b border-ink/10 pb-1">
                  <span>{networksContent.ecmColonisation}</span>
                  <span className="font-bold">
                    {typeof system.metrics.ecm !== "number" ||
                    !Number.isFinite(system.metrics.ecm)
                      ? "—"
                      : `${system.metrics.ecm}%`}
                  </span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>{networksContent.networkType}</span>
                  <span className="font-bold text-chloro">
                    {isAMF
                      ? networksContent.typeAmf
                      : isECM
                        ? networksContent.typeEcm
                        : networksContent.typeUndefined}
                  </span>
                </div>
              </div>
            </DataCard>
          );
        })}
      </div>
    </div>
  );
}
