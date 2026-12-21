// apps/web/components/features/dashboard/components/tabs/SatelliteTab.tsx
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Globe } from "lucide-react";
import type { SatelliteLayer } from "@/data/layerConfig";

const SatelliteMap = dynamic(
  () => import("../SatelliteMap").then((mod) => mod.SatelliteMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[400px] bg-paper/50 animate-pulse border border-ink/20 flex items-center justify-center font-mono text-xs text-ink/50">
        Conectando con los satélites Copernicus...
      </div>
    ),
  },
);

export function SatelliteTab() {
  const [activeLayer, setActiveLayer] = useState<SatelliteLayer>("NDVI");
  const isRadar = activeLayer === "S1_SAR";

  return (
    <div className="bg-card border border-ink/20 overflow-hidden">
      <div className="p-4 border-b border-ink/10 bg-paper/30 flex justify-between items-center">
        <h2 className="text-lg font-serif font-bold text-ink flex items-center gap-2">
          <Globe className="w-4 h-4 text-chloro" />
          Verificación Satelital
        </h2>
        <span
          className={`font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 border transition-colors ${
            isRadar
              ? "bg-chloro/10 text-chloro border-chloro/30 font-bold"
              : "bg-paper text-ink/60 border-ink/20"
          }`}
        >
          {isRadar ? "Sentinel-1 GRD · Radar SAR" : "Sentinel-2 L2A · Óptico"}
        </span>
      </div>
      <SatelliteMap activeLayer={activeLayer} onLayerChange={setActiveLayer} />
    </div>
  );
}
