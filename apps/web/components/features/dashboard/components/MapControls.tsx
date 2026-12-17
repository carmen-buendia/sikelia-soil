// apps/web/components/features/dashboard/components/MapControls.tsx
"use client";

import { LngLatBoundsTuple } from "@/hooks/useSatelliteData";
import { useState } from "react";
import { NavigationControl, ScaleControl, useMap } from "react-map-gl/maplibre";

interface MapControlsProps {
  fincaBounds?: LngLatBoundsTuple;
  fincaCenter: [number, number]; // [lat, lng] tal como viene de useSatelliteData
  cursorCoords: { lat: number; lng: number } | null;
}

export function MapControls({
  fincaBounds,
  fincaCenter,
  cursorCoords,
}: MapControlsProps) {
  const { current: map } = useMap();
  const [is3D, setIs3D] = useState(true);

  const handleCenterFinca = () => {
    if (!map) return;
    if (fincaBounds) {
      map.fitBounds(fincaBounds, {
        padding: 40,
        pitch: is3D ? 50 : 0,
        duration: 1000,
      });
    } else {
      // Convertimos [lat, lng] -> [lng, lat] para MapLibre
      map.flyTo({
        center: [fincaCenter[1], fincaCenter[0]],
        zoom: 17,
        pitch: is3D ? 50 : 0,
        duration: 1000,
      });
    }
  };

  const togglePitch = () => {
    if (!map) return;
    const next3D = !is3D;
    setIs3D(next3D);
    map.easeTo({
      pitch: next3D ? 50 : 0,
      bearing: next3D ? -15 : 0,
      duration: 700,
    });
  };

  return (
    <>
      {/* Controles estándar de zoom y brújula 3D */}
      <NavigationControl position="top-left" visualizePitch />

      {/* Escala métrica abajo a la izquierda */}
      <ScaleControl position="bottom-left" unit="metric" />

      {/* Botones personalizados arriba a la derecha */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
        <button
          type="button"
          onClick={handleCenterFinca}
          title="Centrar en la finca"
          className="w-9 h-9 flex items-center justify-center text-lg bg-white/95 hover:bg-white border border-black/20 rounded shadow cursor-pointer transition"
        >
          🏠
        </button>

        <button
          type="button"
          onClick={togglePitch}
          title={is3D ? "Cambiar a vista cenital 2D" : "Cambiar a relieve 3D"}
          className="w-9 h-9 flex items-center justify-center text-xs font-bold text-gray-800 bg-white/95 hover:bg-white border border-black/20 rounded shadow cursor-pointer transition"
        >
          {is3D ? "2D" : "3D"}
        </button>
      </div>

      {/* Coordenadas en tiempo real (ajustado ligeramente para no pisar LayerLegend) */}
      <div className="absolute bottom-3 left-32 z-10 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded shadow font-mono text-xs text-gray-800 border border-black/10 pointer-events-none">
        {cursorCoords
          ? `${cursorCoords.lat.toFixed(5)}, ${cursorCoords.lng.toFixed(5)}`
          : "—, —"}
      </div>
    </>
  );
}
