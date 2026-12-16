// apps/web/components/features/dashboard/components/tabs/SatelliteTab.tsx
"use client";

import dynamic from "next/dynamic";
import { Globe } from "lucide-react";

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
  return (
    <div className="bg-card border border-ink/20 overflow-hidden">
      <div className="p-4 border-b border-ink/10 bg-paper/30 flex justify-between items-center">
        <h2 className="text-lg font-serif font-bold text-ink flex items-center gap-2">
          <Globe className="w-4 h-4 text-chloro" />
          Verificación Satelital
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-widest text-ink/50 bg-paper px-2 py-1 border border-ink/20">
          Sentinel-2 L2A
        </span>
      </div>
      <SatelliteMap />
    </div>
  );
}
