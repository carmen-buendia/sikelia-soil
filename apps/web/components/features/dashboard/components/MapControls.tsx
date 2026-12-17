// apps/web/components/features/dashboard/components/MapControls.tsx
"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapControlsProps {
  fincaBounds?: L.LatLngBounds;
  fincaCenter: L.LatLngTuple;
}

export function MapControls({ fincaBounds, fincaCenter }: MapControlsProps) {
  const map = useMap();

  useEffect(() => {
    const scale = L.control.scale({
      position: "bottomleft",
      imperial: false,
      metric: true,
    });
    scale.addTo(map);

    const HomeControl = L.Control.extend({
      options: { position: "topright" },
      onAdd() {
        const btn = L.DomUtil.create("button", "leaflet-bar");
        btn.innerHTML = "🏠";
        btn.title = "Centrar en la finca";
        btn.style.cssText =
          "width:34px;height:34px;font-size:18px;background:#fff;border:2px solid rgba(0,0,0,0.2);border-radius:4px;cursor:pointer;";
        L.DomEvent.on(btn, "click", (e) => {
          L.DomEvent.stop(e);
          if (fincaBounds && fincaBounds.isValid()) {
            map.fitBounds(fincaBounds, { padding: [24, 24] });
          } else {
            map.setView(fincaCenter, 18);
          }
        });
        return btn;
      },
    });
    const homeControl = new HomeControl();
    homeControl.addTo(map);

    const CoordsControl = L.Control.extend({
      options: { position: "bottomright" },
      onAdd() {
        const div = L.DomUtil.create("div");
        div.style.cssText =
          "background:rgba(255,255,255,0.9);padding:4px 8px;border-radius:4px;font-family:monospace;font-size:12px;color:#222;";
        div.textContent = "—, —";
        return div;
      },
    });
    const coordsControl = new CoordsControl();
    coordsControl.addTo(map);
    const coordsDiv = (coordsControl as any)._container as HTMLDivElement;

    const onMove = (e: L.LeafletMouseEvent) => {
      coordsDiv.textContent = `${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
    };
    map.on("mousemove", onMove);

    return () => {
      map.off("mousemove", onMove);
      scale.remove();
      homeControl.remove();
      coordsControl.remove();
    };
  }, [map, fincaBounds, fincaCenter]);

  return null;
}
