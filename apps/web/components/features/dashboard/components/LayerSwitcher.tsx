"use client";

import { getLayerConfigs, type SatelliteLayer } from "@/data/layerConfig";

interface LayerSwitcherProps {
  active: SatelliteLayer;
  onChange: (id: SatelliteLayer) => void;
}

export function LayerSwitcher({ active, onChange }: LayerSwitcherProps) {
  const isRadar = active === "S1_SAR";
  const opticalLayers = getLayerConfigs().filter((l) => l.id !== "S1_SAR");

  return (
    <div className="absolute top-3 left-14 z-[1100] flex flex-col gap-1.5 max-w-[calc(100%-120px)]">
      {/* Conmutador principal de satélite: Sentinel-2 (Óptico) vs Sentinel-1 (Radar SAR) */}
      <div className="inline-flex self-start rounded bg-white/95 p-0.5 shadow border border-black/15 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => {
            if (isRadar) onChange("NDVI");
          }}
          className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-sm transition-colors ${
            !isRadar
              ? "bg-[#2B363C] text-white"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          Sentinel-2 · Óptico
        </button>
        <button
          type="button"
          onClick={() => onChange("S1_SAR")}
          className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-sm transition-colors ${
            isRadar
              ? "bg-[#4F7A5C] text-white"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          Sentinel-1 · Radar SAR
        </button>
      </div>

      {/* Sub-selector de índices solo visible cuando está activo Sentinel-2 */}
      {!isRadar && (
        <div className="flex gap-1 flex-wrap">
          {opticalLayers.map((layer) => (
            <div key={layer.id} className="relative group">
              <button
                type="button"
                onClick={() => onChange(layer.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded shadow transition-colors ${
                  active === layer.id
                    ? "bg-[#4F7A5C] text-white"
                    : "bg-white/90 text-gray-700 hover:bg-gray-100"
                }`}
                aria-pressed={active === layer.id}
              >
                {layer.label}
              </button>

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
      )}
    </div>
  );
}
