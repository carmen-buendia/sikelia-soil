// apps/web/components/features/dashboard/components/FincaBoundary.tsx
"use client";

import { useEffect } from "react";
import { Source, Layer, useMap } from "react-map-gl/maplibre";
import type { LngLatBoundsTuple } from "@/hooks/useSatelliteData";

interface FincaBoundaryProps {
  boundary: any;
  bounds?: LngLatBoundsTuple;
}

export function FincaBoundary({ boundary, bounds }: FincaBoundaryProps) {
  const { current: map } = useMap();

  useEffect(() => {
    if (!bounds || !map) return;
    map.fitBounds(bounds, {
      padding: 40,
      maxZoom: 17,
      pitch: 0,
      duration: 800,
    });
  }, [map, bounds]);

  if (!boundary) return null;

  return (
    <Source id="finca-boundary" type="geojson" data={boundary}>
      <Layer
        id="finca-boundary-fill"
        type="fill"
        paint={{ "fill-color": "#FFFFFF", "fill-opacity": 0.06 }}
      />
      <Layer
        id="finca-boundary-halo"
        type="line"
        paint={{
          "line-color": "#000000",
          "line-width": 4,
          "line-opacity": 0.45,
        }}
      />
      <Layer
        id="finca-boundary-line"
        type="line"
        paint={{ "line-color": "#FFFFFF", "line-width": 2 }}
      />
    </Source>
  );
}
