import type { ReactNode } from "react";

export type TrendDirection = "up" | "down" | "flat";
export type StatsStatus = "healthy" | "attention" | "alert";

export interface StatsCardProps {
  value: string;
  label: string;
  icon: ReactNode;
  subtext?: string;
  help?: string;
  loading?: boolean;
  status?: StatsStatus;
  trend?: { delta: number; direction: TrendDirection };
}

export function getTrendPresentation(
  trend?: { delta: number; direction: TrendDirection },
) {
  if (!trend) return null;

  const symbol =
    trend.direction === "up" ? "▲" : trend.direction === "down" ? "▼" : "—";
  const color =
    trend.direction === "up"
      ? "text-[#1C7838]"
      : trend.direction === "down"
        ? "text-[#A6611A]"
        : "text-ink/40";

  return { symbol, color, delta: Math.abs(trend.delta).toFixed(2) };
}
