// apps/web/components/features/dashboard/components/ZoneCards.tsx
"use client";

import { Leaf, Droplets, Trees, ArrowRight } from "lucide-react";
import type { ZoneData, ZoneStatus } from "@sikelia-soil/core";

const STATUS_STYLES: Record<
  ZoneStatus | "unknown",
  { label: string; className: string }
> = {
  healthy: {
    label: "Saludable",
    className: "text-chloro bg-chloro/10 border-chloro/30",
  },
  attention: {
    label: "Atención",
    className: "text-solar bg-solar/10 border-solar/30",
  },
  alert: {
    label: "Alerta",
    className: "text-red-600 bg-red-50 border-red-300",
  },
  unknown: {
    label: "Sin estado",
    className: "text-ink/50 bg-paper border-ink/20",
  },
};

const FALLBACK_STATUS = {
  label: "Sin estado",
  className: "text-ink/50 bg-paper border-ink/20",
};

interface ZoneCardProps {
  zone: ZoneData;
  onViewHistory?: (id: string) => void;
}

export function ZoneCard({ zone, onViewHistory }: ZoneCardProps) {
  const statusKey = (zone.status ?? "unknown") as ZoneStatus | "unknown";
  const status = STATUS_STYLES[statusKey] ?? FALLBACK_STATUS;

  return (
    <div className="bg-card border border-ink/20 hover:border-ink/40 transition-colors flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-ink/10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-2xl shrink-0">{zone.icon}</span>
          <div className="min-w-0">
            <h3 className="font-serif font-bold text-ink truncate">
              {zone.name}
            </h3>
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink/50">
              {zone.areaHa} ha
            </p>
          </div>
        </div>
        <span
          className={`px-2 py-0.5 border text-[10px] uppercase tracking-widest font-bold shrink-0 ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 divide-x divide-ink/10">
        <div className="p-3">
          <div className="flex items-center gap-1 mb-1">
            <Leaf className="w-3 h-3 text-chloro" />
            <span className="font-mono text-[9px] uppercase tracking-wider text-ink/50">
              SHI
            </span>
          </div>
          <p className="font-mono text-lg font-bold text-ink">
            {zone.soilHealth != null ? zone.soilHealth : "—"}
          </p>
        </div>
        <div className="p-3">
          <div className="flex items-center gap-1 mb-1">
            <Droplets className="w-3 h-3 text-blue-500" />
            <span className="font-mono text-[9px] uppercase tracking-wider text-ink/50">
              Agua
            </span>
          </div>
          <p className="font-mono text-lg font-bold text-ink">
            {zone.moisture != null ? `${zone.moisture}%` : "—"}
          </p>
        </div>
        <div className="p-3">
          <div className="flex items-center gap-1 mb-1">
            <Trees className="w-3 h-3 text-solar" />
            <span className="font-mono text-[9px] uppercase tracking-wider text-ink/50">
              COS
            </span>
          </div>
          <p className="font-mono text-lg font-bold text-ink">
            {zone.organicCarbon != null ? `${zone.organicCarbon}%` : "—"}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-ink/10 flex items-center justify-between">
        <span className="font-mono text-[10px] text-ink/50">
          Últ. observación:{" "}
          {new Date(zone.lastObservation).toLocaleDateString("es-ES", {
            day: "2-digit",
            month: "short",
          })}
        </span>
        {onViewHistory && (
          <button
            onClick={() => onViewHistory(zone.id)}
            className="font-mono text-[10px] uppercase tracking-widest font-bold text-solar hover:text-ink transition-colors flex items-center gap-1"
          >
            Historial <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}
