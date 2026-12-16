"use client";

import type { LayerConfig } from "@/data/layerConfig";

export function LayerLegend({ config }: { config: LayerConfig }) {
  if (!config.legend && !config.legendNote) return null;

  return (
    <div className="absolute bottom-3 right-3 z-[1100] bg-white/95 rounded shadow p-3 max-w-[220px]">
      <div className="text-xs font-semibold text-gray-800 mb-2">
        {config.label}
      </div>

      {config.legend && (
        <ul className="space-y-1">
          {config.legend.map((stop, i) => (
            <li
              key={i}
              className="flex items-center gap-2 text-[10px] text-gray-700"
            >
              <span
                className="inline-block w-4 h-3 rounded-sm border border-gray-300"
                style={{ backgroundColor: stop.color }}
              />
              <span>{stop.label}</span>
            </li>
          ))}
        </ul>
      )}

      {!config.legend && config.legendNote && (
        <div className="text-[10px] text-gray-500 leading-snug">
          {config.legendNote}
        </div>
      )}

      {config.legend && config.legendNote && (
        <div className="text-[10px] text-gray-500 leading-snug mt-2 border-t pt-1.5">
          {config.legendNote}
        </div>
      )}
    </div>
  );
}
