"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import fincaBoundary from "@/data/finca-boundary.json";

interface FincaBoundaryProps {
  onBoundsReady?: (bounds: L.LatLngBounds) => void;
}

export function FincaBoundary({ onBoundsReady }: FincaBoundaryProps) {
  const map = useMap();

  useEffect(() => {
    const layer = L.geoJSON(fincaBoundary as any, {
      style: {
        color: "#FFFFFF",
        weight: 2,
        fillOpacity: 0.08,
      },
    }).addTo(map);

    const bounds = layer.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [24, 24],
        maxZoom: 17,
      });
      onBoundsReady?.(bounds);
    }

    return () => {
      layer.remove();
    };
  }, [map, onBoundsReady]);

  return null;
}
