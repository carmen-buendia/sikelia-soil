"use client";

import { getLayerConfigs, type SatelliteLayer } from "@/data/layerConfig";

interface Props {
  active: SatelliteLayer;
  onChange: (id: SatelliteLayer) => void;
}

export function LayerSwitcher({ active, onChange }: Props) {
  const layers = getLayerConfigs();

  return (
    <div className="absolute top-3 left-14 z-[1100] flex gap-1">
      {layers.map((layer) => (
        <div key={layer.id} className="relative group">
          <button
            onClick={() => onChange(layer.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded shadow ${
              active === layer.id
                ? "bg-[#4F7A5C] text-white"
                : "bg-white/90 text-gray-700 hover:bg-gray-100"
            }`}
            aria-pressed={active === layer.id}
          >
            {layer.label}
          </button>

          {/* Tooltip explicativo */}
          <div
            role="tooltip"
            className="pointer-events-none absolute left-0 top-full mt-2 hidden w-80 group-hover:block group-focus-within:block z-[1200] rounded-lg bg-gray-900/95 text-white p-3 shadow-lg text-left"
          >
            <div className="text-xs font-semibold mb-1">{layer.label}</div>
            <p className="text-[11px] leading-snug text-gray-200 mb-2">
              {layer.description}
            </p>
            <div className="text-[10px] uppercase tracking-wide text-gray-400 mb-1">
              Qué vigila
            </div>
            <ul className="text-[11px] leading-snug text-gray-100 list-disc pl-4 space-y-0.5">
              {layer.watches.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
