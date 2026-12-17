// apps/web/components/features/dashboard/components/ServerStatus.tsx
"use client";

import { Wifi, WifiOff, Loader2, Satellite } from "lucide-react";
import type { ConnectionStatus } from "@/hooks/useServerStatus";

interface ServerStatusProps {
  sensors: ConnectionStatus;
  satellite: ConnectionStatus;
}

const SENSOR_CONFIG = {
  checking: {
    icon: Loader2,
    text: "Conectando con los sensores…",
    className: "text-ink/60",
    animate: "animate-spin",
  },
  online: {
    icon: Wifi,
    text: "Sensores conectados",
    className: "text-chloro",
    animate: "",
  },
  offline: {
    icon: WifiOff,
    text: "Sensores desconectados",
    className: "text-sicilian-red",
    animate: "",
  },
} as const;

const SATELLITE_CONFIG = {
  checking: {
    icon: Loader2,
    text: "Verificando satélite…",
    className: "text-ink/60",
    animate: "animate-spin",
  },
  online: {
    icon: Satellite,
    text: "Satélite conectado",
    className: "text-chloro",
    animate: "",
  },
  offline: {
    icon: Satellite,
    text: "Satélite desconectado",
    className: "text-sicilian-red",
    animate: "",
  },
} as const;

/**
 * Indicadores compactos del estado de satélite y sensores para el header.
 * Solo iconos; el texto aparece como tooltip al pasar el ratón o al enfocar con teclado.
 */
export function ServerStatus({ sensors, satellite }: ServerStatusProps) {
  const currentSensor = SENSOR_CONFIG[sensors];
  const SensorIcon = currentSensor.icon;

  const currentSatellite = SATELLITE_CONFIG[satellite];
  const SatelliteIcon = currentSatellite.icon;

  return (
    <div className="flex items-center gap-1">
      {/* Indicador Satélite */}
      <div className="relative group">
        <span
          tabIndex={0}
          role="status"
          aria-label={currentSatellite.text}
          aria-describedby="satellite-status-tooltip"
          className={`flex items-center justify-center w-8 h-8 cursor-default outline-none focus-visible:ring-2 focus-visible:ring-ink ${currentSatellite.className}`}
        >
          <SatelliteIcon
            className={`w-5 h-5 ${currentSatellite.animate}`}
            aria-hidden="true"
          />
        </span>
        <span
          id="satellite-status-tooltip"
          role="tooltip"
          className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap bg-ink text-paper font-mono text-xs px-2 py-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity z-50"
        >
          {currentSatellite.text}
        </span>
      </div>

      {/* Indicador Sensores (estilo original) */}
      <div className="relative group">
        <span
          tabIndex={0}
          role="status"
          aria-label={currentSensor.text}
          aria-describedby="server-status-tooltip"
          className={`flex items-center justify-center w-8 h-8 cursor-default outline-none focus-visible:ring-2 focus-visible:ring-ink ${currentSensor.className}`}
        >
          <SensorIcon
            className={`w-5 h-5 ${currentSensor.animate}`}
            aria-hidden="true"
          />
        </span>
        <span
          id="server-status-tooltip"
          role="tooltip"
          className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap bg-ink text-paper font-mono text-xs px-2 py-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity z-50"
        >
          {currentSensor.text}
        </span>
      </div>
    </div>
  );
}
