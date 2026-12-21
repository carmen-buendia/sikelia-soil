"use client";

import type { LayerConfig } from "@/data/layerConfig";

interface LayerLegendProps {
  config?: LayerConfig;
}

export function LayerLegend({ config }: LayerLegendProps) {
  if (!config) return null;

  const hasStops = config.legend && config.legend.length > 0;
  const hasNote = Boolean(config.legendNote);
  if (!hasStops && !hasNote) return null;

  const isRadar = config.id === "S1_SAR";

  return (
    <div className="absolute bottom-3 right-3 z-[1100] bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-black/10 p-3 max-w-[260px]">
      <div className="text-xs font-bold text-gray-900 leading-tight">
        {config.label}
      </div>

      {config.description && (
        <p className="text-[10px] text-gray-600 mt-0.5 leading-snug">
          {config.description}
        </p>
      )}

      {hasStops && (
        <div className="mt-2 pt-2 border-t border-gray-200 space-y-1">
          {config.legend.map((stop, i) => (
            <div key={i} className="flex items-center gap-2">
              <span
                className="inline-block w-5 h-3 rounded-sm border border-gray-400/60 shrink-0"
                style={{ backgroundColor: stop.color }}
              />
              <span className="text-[10px] text-gray-800 leading-tight">
                {stop.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {hasNote && (
        <p
          className={`text-[10px] text-gray-600 leading-snug ${
            hasStops ? "mt-2 pt-2 border-t border-gray-200" : "mt-2"
          }`}
        >
          {config.legendNote}
        </p>
      )}

      <div className="text-[9px] text-gray-400 mt-2 uppercase tracking-wider">
        {isRadar
          ? "Sentinel-1 GRD · Radar SAR · Copernicus"
          : "Sentinel-2 L2A · Copernicus"}
      </div>
    </div>
  );
}
