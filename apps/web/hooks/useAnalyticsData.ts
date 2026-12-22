// apps/web/hooks/useAnalyticsData.ts
"use client";

import { useMemo } from "react";
import type { AnalyticsRow } from "@sikelia-soil/core";
import { useCropSystemsContext } from "@/components/features/crops/CropSystemsProvider";
import { useTranslations } from "@/i18n/LocaleProvider";

export function useAnalyticsData() {
  const { systems } = useCropSystemsContext();
  const t = useTranslations().content.cropsPage.analytics;

  return useMemo(() => {
    const rows: AnalyticsRow[] = systems.map((s) => {
      // Usamos el template del sistema para buscar su texto de interpretación
      const templateText = t.interpretationTemplates[s.template] || "";

      return {
        id: s.id,
        name: s.name,
        icon: s.icon,
        template: s.template,
        // Usamos ?? 0 por si el sistema aún no tiene estas métricas guardadas
        shi: s.metrics.shi ?? 0,
        amf: s.metrics.amf ?? 0,
        glomalin: s.metrics.glomalin ?? 0,
        // Reemplazamos el placeholder "{name}" con el nombre real del sistema
        interpretation: templateText.replace("{name}", s.name),
      };
    });

    return {
      rows,
      hasData: rows.length > 0,
      series: t.series,
      thresholds: t.thresholds,
      cycle: { title: t.cycleTitle, desc: t.cycleDesc },
    };
  }, [systems, t]);
}
