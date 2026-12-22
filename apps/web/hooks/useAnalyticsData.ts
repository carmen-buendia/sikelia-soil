// apps/web/hooks/useAnalyticsData.ts
"use client";

import { useMemo } from "react";
import type { AnalyticsRow } from "@sikelia-soil/core";
import { useCropSystemsContext } from "@/components/features/crops/CropSystemsProvider";
import { useTranslations } from "@/i18n/LocaleProvider";

function toMetric(value: number | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function useAnalyticsData() {
  const { systems } = useCropSystemsContext();
  const t = useTranslations().content.cropsPage.analytics;

  return useMemo(() => {
    const rows: AnalyticsRow[] = systems.flatMap((s) => {
      const shi = toMetric(s.metrics.shi);
      const amf = toMetric(s.metrics.amf);
      const glomalin = toMetric(s.metrics.glomalin);
      if (shi === null && amf === null && glomalin === null) return [];

      // Usamos el template del sistema para buscar su texto de interpretación
      const templateText = t.interpretationTemplates[s.template] || "";

      return [
        {
          id: s.id,
          name: s.name,
          icon: s.icon,
          template: s.template,
          shi,
          amf,
          glomalin,
          // Reemplazamos el placeholder "{name}" con el nombre real del sistema
          interpretation: templateText.replace("{name}", s.name),
        },
      ];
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
