// apps/web/components/features/dashboard/components/SummaryKpis.tsx
"use client";

import { StatsCard } from "./StatsCards";
import type { KpiDisplay } from "@/hooks/useSummaryKpis";

interface SummaryKpisProps {
  kpis: KpiDisplay[];
}

export function SummaryKpis({ kpis }: SummaryKpisProps) {
  return (
    <div className="bg-card border border-ink/20">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-x divide-y md:divide-y-0 divide-ink/10">
        {kpis.map(
          ({ kpi, labels, icon: Icon, status, trend, subtext, loading }) => (
            <StatsCard
              key={kpi.id}
              value={kpi.value}
              label={labels.label ?? kpi.id ?? "Indicador"}
              icon={<Icon className="w-5 h-5" />}
              subtext={subtext}
              help={labels.help}
              loading={loading}
              status={status}
              trend={trend ?? undefined}
            />
          ),
        )}
      </div>
    </div>
  );
}
