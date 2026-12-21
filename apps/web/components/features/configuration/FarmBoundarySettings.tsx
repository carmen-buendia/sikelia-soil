// apps/web/components/features/configuration/FarmBoundarySettings.tsx
"use client";

import { useState, useEffect } from "react";
import { MapPin, Save, Check } from "lucide-react";
import { Button, DataCard } from "@sikelia-soil/ui";
import { invalidateBoundaryCache } from "@/hooks/useSatelliteData";
import { invalidateAllClientCaches } from "@/lib/cache/clientCacheRegistry";

function buildPolygonFromCenter(
  lat: number,
  lng: number,
  radiusMeters: number,
) {
  const dLat = radiusMeters / 111320;
  const dLng = radiusMeters / (111320 * Math.cos((lat * Math.PI) / 180));

  return {
    type: "Feature",
    properties: {},
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [lng - dLng, lat - dLat],
          [lng + dLng, lat - dLat],
          [lng + dLng, lat + dLat],
          [lng - dLng, lat + dLat],
          [lng - dLng, lat - dLat],
        ],
      ],
    },
  };
}

export function FarmBoundarySettings() {
  const [farmName, setFarmName] = useState("Mi Finca");
  const [inputMode, setInputMode] = useState<"geojson" | "coords">("geojson");
  const [geojsonText, setGeojsonText] = useState("");
  const [latInput, setLatInput] = useState("");
  const [lngInput, setLngInput] = useState("");
  const [radiusInput, setRadiusInput] = useState("150");
  const [status, setStatus] = useState<{
    type: "idle" | "saving" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  useEffect(() => {
    fetch("/api/farm/boundary")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json) {
          setGeojsonText(JSON.stringify(json, null, 2));
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveFarmBoundary = async () => {
    setStatus({ type: "saving" });

    let payloadBoundary: unknown;

    if (inputMode === "geojson") {
      if (!geojsonText.trim()) {
        setStatus({
          type: "error",
          message: "Pega un objeto GeoJSON válido antes de guardar.",
        });
        return;
      }
      try {
        payloadBoundary = JSON.parse(geojsonText);
      } catch {
        setStatus({
          type: "error",
          message: "El texto introducido no es un JSON válido.",
        });
        return;
      }
    } else {
      const lat = Number(latInput.replace(",", "."));
      const lng = Number(lngInput.replace(",", "."));
      const radius = Math.max(20, Math.min(5000, Number(radiusInput) || 150));

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        setStatus({
          type: "error",
          message:
            "Introduce una latitud y longitud válidas (ej. 37.6000, 14.0000).",
        });
        return;
      }

      payloadBoundary = buildPolygonFromCenter(lat, lng, radius);
      setGeojsonText(JSON.stringify(payloadBoundary, null, 2));
    }

    try {
      const res = await fetch("/api/farm/boundary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: farmName,
          boundary: payloadBoundary,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.error || "No se pudo guardar la parcela.",
        });
        return;
      }

      invalidateBoundaryCache();
      invalidateAllClientCaches();
      setStatus({
        type: "success",
        message:
          "Parcela guardada en tu cuenta privada. Ya puedes verla en el Dashboard.",
      });
    } catch {
      setStatus({
        type: "error",
        message: "Error de conexión al guardar la parcela.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <DataCard className="p-6">
        <h3 className="text-lg font-bold text-ink mb-2 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-chloro" />
          Coordenadas y Perímetro de tu Parcela
        </h3>
        <p className="text-sm text-ink/60 mb-6">
          Estos datos son privados y solo son visibles desde tu cuenta.
          Copernicus Sentinel-2 utilizará este perímetro para calcular tus
          índices de vegetación y humedad.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
              Nombre de la finca
            </label>
            <input
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              placeholder="Ej. Oliveto Nord"
              className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInputMode("geojson")}
              className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider font-bold border ${
                inputMode === "geojson"
                  ? "bg-ink text-paper border-ink"
                  : "bg-paper text-ink/70 border-ink/20 hover:border-ink"
              }`}
            >
              Pegar GeoJSON (Polígono)
            </button>
            <button
              type="button"
              onClick={() => setInputMode("coords")}
              className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider font-bold border ${
                inputMode === "coords"
                  ? "bg-ink text-paper border-ink"
                  : "bg-paper text-ink/70 border-ink/20 hover:border-ink"
              }`}
            >
              Coordenadas (Lat / Lng)
            </button>
          </div>

          {inputMode === "geojson" ? (
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                Polígono GeoJSON (Feature o Polygon)
              </label>
              <textarea
                rows={8}
                value={geojsonText}
                onChange={(e) => setGeojsonText(e.target.value)}
                placeholder='{"type":"Feature","properties":{},"geometry":{"type":"Polygon","coordinates":[[[...]]]}}'
                className="w-full p-3 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-xs focus:outline-none focus:border-ink"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                  Latitud
                </label>
                <input
                  type="text"
                  value={latInput}
                  onChange={(e) => setLatInput(e.target.value)}
                  placeholder="Ej. 37.6000"
                  className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                  Longitud
                </label>
                <input
                  type="text"
                  value={lngInput}
                  onChange={(e) => setLngInput(e.target.value)}
                  placeholder="Ej. 14.0000"
                  className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/60 mb-1">
                  Radio aprox. (metros)
                </label>
                <input
                  type="number"
                  min="20"
                  max="5000"
                  value={radiusInput}
                  onChange={(e) => setRadiusInput(e.target.value)}
                  className="w-full px-3 py-2 border border-ink/20 !rounded-none bg-paper text-ink font-mono text-sm focus:outline-none focus:border-ink"
                />
              </div>
            </div>
          )}

          {status.type === "error" && (
            <p className="font-mono text-xs text-sicilian-red font-bold">
              {status.message}
            </p>
          )}

          {status.type === "success" && (
            <p className="font-mono text-xs text-chloro font-bold">
              {status.message}
            </p>
          )}
        </div>
      </DataCard>

      <Button
        onClick={handleSaveFarmBoundary}
        disabled={status.type === "saving"}
        variant="cta"
        className="w-full px-8 py-3 font-mono text-xs uppercase tracking-widest font-bold transition-colors"
        icon={
          status.type === "success" ? (
            <Check className="w-4 h-4" />
          ) : (
            <Save className="w-4 h-4" />
          )
        }
      >
        {status.type === "saving"
          ? "Guardando parcela..."
          : "Guardar coordenadas de mi parcela"}
      </Button>
    </div>
  );
}
