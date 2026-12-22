// apps/web/lib/dashboard/kpiHelpers.ts
import { Leaf, type LucideIcon } from "lucide-react";
import { DASHBOARD_ICONS } from "@/config/icon-map";
import { getLocale } from "@sikelia-soil/core";
import type { LocaleKey } from "@sikelia-soil/core";

export type KpiLabel = { label?: string; subtext?: string; help?: string };

export function getKpiLabels(
  id: string | undefined,
  locale: LocaleKey,
): KpiLabel {
  if (!id) return {};
  const kpis = getLocale(locale).kpis;
  return id in kpis ? kpis[id as keyof typeof kpis] : { label: id };
}

const iconMap: Record<string, LucideIcon> =
  DASHBOARD_ICONS as unknown as Record<string, LucideIcon>;

export function getIcon(name: string | undefined): LucideIcon {
  if (!name) return Leaf;
  return iconMap[name] ?? Leaf;
}

export function formatSceneDate(iso: string, locale: LocaleKey): string {
  try {
    return new Date(iso).toLocaleDateString(locale, {
      day: "2-digit",
      month: "short",
    });
  } catch {
    return iso.slice(0, 10);
  }
}
