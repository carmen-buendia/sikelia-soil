// apps/web/components/features/dashboard/components/SummaryAlerts.tsx
"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import type { RecommendationItem } from "@sicilia-soil/core";
import { PRIORITY_STYLES } from "@/config/recommendation.styles";

interface SummaryAlertsProps {
  alerts: RecommendationItem[];
  title: string;
  emptyLabel: string;
  viewAllLabel: string;
}

export function SummaryAlerts({
  alerts,
  title,
  emptyLabel,
  viewAllLabel,
}: SummaryAlertsProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-serif font-bold text-ink flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-solar" />
          {title}
        </h2>
        <Link
          href="/engine"
          className="font-mono text-xs uppercase tracking-widest font-bold text-solar hover:text-ink transition-colors flex items-center gap-1"
        >
          {viewAllLabel} <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="bg-card border border-ink/20 p-6 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-chloro font-bold">
              {emptyLabel}
            </p>
          </div>
        ) : (
          alerts.map((alert) => {
            const style = PRIORITY_STYLES[alert.priority];
            return (
              <Link
                key={alert.id}
                href="/engine"
                className="block bg-card border border-ink/20 hover:bg-paper transition-colors p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl">{alert.icon ?? "⚠️"}</span>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-mono text-[10px] font-bold ${style.text} uppercase tracking-widest`}
                    >
                      {style.label}
                    </p>
                    <p className="font-serif text-base font-bold text-ink mt-1">
                      {alert.title}
                    </p>
                    <p className="font-mono text-xs text-ink/60 mt-1">
                      {alert.zoneName}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
