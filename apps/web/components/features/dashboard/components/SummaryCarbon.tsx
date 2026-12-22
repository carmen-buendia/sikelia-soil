// apps/web/components/features/dashboard/components/SummaryCarbon.tsx
"use client";

import { Trees } from "lucide-react";
import type { CarbonSummary } from "@sikelia-soil/core";

interface SummaryCarbonProps {
  carbon: CarbonSummary;
  labels: {
    title: string;
    soc: string;
    bulkDensity: string;
    depth: string;
    co2: string;
  };
}

export function SummaryCarbon({ carbon, labels }: SummaryCarbonProps) {
  return (
    <div className="bg-card border border-ink/20 p-5">
      <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-chloro flex items-center gap-2 mb-4 pb-2 border-b border-ink/10">
        <Trees className="w-4 h-4" />
        {labels.title}
      </h4>
      <div className="space-y-0 font-mono">
        <CarbonRow
          label={labels.soc}
          value={
            carbon.organicCarbonPercent != null
              ? `${carbon.organicCarbonPercent}%`
              : "—"
          }
        />
        <CarbonRow
          label={labels.bulkDensity}
          value={
            carbon.bulkDensity != null ? `${carbon.bulkDensity} g/cm³` : "—"
          }
        />
        <CarbonRow
          label={labels.depth}
          value={carbon.depth != null ? `${carbon.depth} cm` : "—"}
        />
        <div className="flex justify-between items-center pt-3">
          <span className="text-ink/60 uppercase text-[10px] tracking-wider">
            {labels.co2}
          </span>
          <span className="font-serif text-xl font-bold text-solar">
            {carbon.co2Sequestration != null
              ? `${carbon.co2Sequestration} t/ha`
              : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}

function CarbonRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-ink/10">
      <span className="text-ink/60 uppercase text-[10px] tracking-wider">
        {label}
      </span>
      <span className="font-bold text-sm text-ink">{value}</span>
    </div>
  );
}
