// apps/web/components/features/crops/Sentinel2Block.tsx
"use client";

import { Satellite, RefreshCw } from "lucide-react";
import { useFincaSatellite } from "@/hooks/useFincaSatellite";
import {
  ndviToStatus,
  ndmiToStatus,
  bsiToStatus,
  trend,
} from "@/hooks/useSatelliteStats";
import { SatelliteStatPoint } from "@sikelia-soil/core";
import { useLocale, useTranslations } from "@/i18n/LocaleProvider";

type StatusKey = "healthy" | "attention" | "alert";

const STATUS_COLOR: Record<StatusKey, string> = {
  healthy: "bg-[#4D9221]",
  attention: "bg-[#D9A15E]",
  alert: "bg-[#A6611A]",
};

interface IndexDef {
  key: "NDVI" | "NDMI" | "BSI";
  label: string;
  hint: "ndvi" | "ndmi" | "bsi";
  unitDecimals: number;
}

const INDICES: IndexDef[] = [
  { key: "NDVI", label: "NDVI", hint: "ndvi", unitDecimals: 2 },
  { key: "NDMI", label: "NDMI", hint: "ndmi", unitDecimals: 2 },
  { key: "BSI", label: "BSI", hint: "bsi", unitDecimals: 2 },
];

interface Sentinel2BlockProps {
  /** Título visible del bloque. */
  title?: string;
  /** Variante visual: card (por defecto) o compact. */
  variant?: "card" | "compact";
  /** Mostrar flechas de tendencia junto a cada índice. */
  showTrend?: boolean;
  /** Mostrar min/max/fecha debajo de cada índice. */
  showRange?: boolean;
  /** Mostrar nota al pie sobre el alcance (finca, no sistema). */
  showScopeNote?: boolean;
  /** Clases adicionales para el contenedor. */
  className?: string;
}

function fmt(n: number | undefined, decimals = 2): string {
  return n == null ? "—" : n.toFixed(decimals);
}

function formatSceneDate(iso: string, locale: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso.slice(0, 10)
    : date.toLocaleDateString(locale, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function statusForIndex(
  key: IndexDef["key"],
  point: SatelliteStatPoint | null,
): StatusKey {
  if (!point) return "attention";
  if (key === "NDVI") return ndviToStatus(point.mean);
  if (key === "NDMI") return ndmiToStatus(point.mean);
  return bsiToStatus(point.mean);
}

function TrendArrow({
  latest,
  previous,
}: {
  latest: SatelliteStatPoint | null;
  previous: SatelliteStatPoint | null;
}) {
  const t = trend(latest, previous);
  if (!t) return null;

  const symbol =
    t.direction === "up" ? "▲" : t.direction === "down" ? "▼" : "—";
  const color =
    t.direction === "up"
      ? "text-[#1C7838]"
      : t.direction === "down"
        ? "text-[#A6611A]"
        : "text-ink/40";

  return (
    <span className={`font-mono text-[10px] ${color}`}>
      {symbol} {Math.abs(t.delta).toFixed(2)}
    </span>
  );
}

export function Sentinel2Block({
  title,
  variant = "card",
  showTrend = true,
  showRange = true,
  showScopeNote = true,
  className = "",
}: Sentinel2BlockProps) {
  const locale = useLocale();
  const translations = useTranslations().ui.satelliteBlock;
  const { latest, previous, loading, error, refetch } = useFincaSatellite(12);
  const statusLabels: Record<StatusKey, string> = {
    healthy: translations.healthy,
    attention: translations.attention,
    alert: translations.alert,
  };

  const anyData =
    latest.NDVI != null || latest.NDMI != null || latest.BSI != null;

  const latestDate =
    latest.NDVI?.to ?? latest.NDMI?.to ?? latest.BSI?.to ?? null;

  const isCompact = variant === "compact";

  return (
    <div
      className={[
        "bg-card border border-ink/20",
        isCompact ? "p-3" : "p-5",
        className,
      ].join(" ")}
    >
      {/* Header */}
      <div
        className={[
          "flex items-center justify-between gap-2",
          isCompact ? "pb-1" : "mb-4 pb-2 border-b border-ink/10",
        ].join(" ")}
      >
        <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-chloro flex items-center gap-2">
          <Satellite className="w-4 h-4" />
          {title ?? translations.title}
        </h4>

        {error && (
          <button
            type="button"
            onClick={refetch}
            className="font-mono text-[10px] uppercase tracking-widest text-[#A6611A] hover:text-ink transition-colors flex items-center gap-1"
            title={error}
          >
            <RefreshCw className="w-3 h-3" />
            {translations.retry}
          </button>
        )}
      </div>

      {/* Cuerpo */}
      {loading ? (
        <div className="font-mono text-xs text-ink/50">
          {translations.loading}
        </div>
      ) : !anyData ? (
        <div className="font-mono text-xs text-ink/50">
          {error
            ? translations.noDataError
            : translations.noScenes}
        </div>
      ) : (
        <div className={isCompact ? "space-y-1" : "space-y-2"}>
          {INDICES.map(({ key, label, hint, unitDecimals }) => {
            const point = latest[key];
            const prev = previous[key];
            const status = statusForIndex(key, point);

            return (
              <div
                key={key}
                className={
                  isCompact
                    ? "flex items-center justify-between text-xs"
                    : "flex items-start justify-between gap-2"
                }
              >
                {/* Left: dot + label + hint */}
                <div className="flex items-center gap-2 min-w-0">
                  {point ? (
                    <span
                      className={`inline-block w-2 h-2 rounded-full shrink-0 ${STATUS_COLOR[status]}`}
                      aria-label={statusLabels[status]}
                      title={statusLabels[status]}
                    />
                  ) : (
                    <span
                      className="inline-block w-2 h-2 rounded-full shrink-0 bg-ink/20"
                      aria-hidden
                    />
                  )}
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink/60">
                    {label}
                  </span>
                  {!isCompact && (
                    <span className="font-mono text-[10px] text-ink/40 truncate">
                      {translations.hints[hint]}
                    </span>
                  )}
                </div>

                {/* Right: value + trend + range */}
                <div className="text-right">
                  <div className="flex items-baseline justify-end gap-2">
                    <span
                      className={`font-mono font-bold text-ink ${
                        isCompact ? "text-sm" : "text-lg"
                      }`}
                    >
                      {point ? fmt(point.mean, unitDecimals) : "—"}
                    </span>
                    {showTrend && point && prev && (
                      <TrendArrow latest={point} previous={prev} />
                    )}
                  </div>

                  {showRange && point && !isCompact && (
                    <div className="font-mono text-[10px] text-ink/50 mt-0.5">
                      {translations.range.min} {fmt(point.min, unitDecimals)} ·{" "}
                      {translations.range.max}{" "}
                      {fmt(point.max, unitDecimals)}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {latestDate && !isCompact && (
            <div className="pt-2 mt-2 border-t border-ink/10 font-mono text-[10px] text-ink/50 flex items-center justify-between">
              <span>{translations.scene}</span>
              <span>{formatSceneDate(latestDate, locale)}</span>
            </div>
          )}
        </div>
      )}

      {/* Nota al pie */}
      {showScopeNote && !isCompact && (
        <p className="mt-3 pt-3 border-t border-ink/10 text-[10px] text-ink/50 leading-snug">
          {translations.scopeNote}
        </p>
      )}
    </div>
  );
}
