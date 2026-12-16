// apps/web/components/features/dashboard/components/FincaBoundary.tsx
"use client";

import { useEffect, useState } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

interface FincaBoundaryProps {
  onBoundsReady?: (bounds: L.LatLngBounds) => void;
}

export function FincaBoundary({ onBoundsReady }: FincaBoundaryProps) {
  const map = useMap();
  const [boundary, setBoundary] = useState<any>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/farm/boundary")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json) setBoundary(json);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!boundary) return;

    const layer = L.geoJSON(boundary, {
      style: {
        color: "#FFFFFF",
        weight: 2,
        fillOpacity: 0.08,
      },
    }).addTo(map);

    const bounds = layer.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [24, 24], maxZoom: 17 });
      onBoundsReady?.(bounds);
    }

    return () => {
      layer.remove();
    };
  }, [map, boundary, onBoundsReady]);

  return null;
}
