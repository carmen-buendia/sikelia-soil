// apps/web/components/features/dashboard/components/tabs/SummaryTab.tsx
"use client";

import { useMemo } from "react";
import { SystemStatusCard } from "@/components/features/engine";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useTodayEngine } from "@/hooks/useTodayEngine";
import { useRecommendations } from "@/hooks/useRecommendations";
import { useSummaryKpis } from "@/hooks/useSummaryKpis";
import { SummaryAlerts } from "../SummaryAlerts";
import { SummaryCarbon } from "../SummaryCarbon";
import { SummaryKpis } from "../SummaryKpis";
import { useTranslations } from "@/i18n/LocaleProvider";

export function SummaryTab() {
  const locale = useTranslations();
  const actionsContent = locale.ui.actions;
  const dashboardContent = locale.ui.dashboard;
  const { carbon } = useDashboardData();
  const {
    output: engine,
    context: engineContext,
    evidence: engineEvidence,
  } = useTodayEngine();
  const recommendations = useRecommendations();
  const kpis = useSummaryKpis();

  const topAlerts = useMemo(
    () =>
      recommendations
        .filter((r) => r.priority === "urgent" || r.priority === "high")
        .slice(0, 3),
    [recommendations],
  );
  const alertsEmptyLabel =
    engine.sourcesUsed.length > 0
      ? dashboardContent.alertsEmpty
      : locale.ui.states.empty;

  return (
    <div className="space-y-6">
      <SummaryKpis kpis={kpis} />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SystemStatusCard
            output={engine}
            context={engineContext}
            evidence={engineEvidence}
          />
        </div>

        <div className="space-y-6">
          <SummaryAlerts
            alerts={topAlerts}
            title={dashboardContent.alertsTitle}
            emptyLabel={alertsEmptyLabel}
            viewAllLabel={actionsContent.viewAll}
          />
          <SummaryCarbon carbon={carbon} labels={dashboardContent.carbon} />
        </div>
      </div>
    </div>
  );
}
