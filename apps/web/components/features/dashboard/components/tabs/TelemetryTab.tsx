// apps/web/components/features/dashboard/components/tabs/TelemetryTab.tsx
"use client";

import { Activity } from "lucide-react";
import { useTranslations } from "@/i18n/LocaleProvider";

export function TelemetryTab() {
  const locale = useTranslations();
  const telemetryContent = locale.ui.telemetry;
  return (
    <div className="bg-card border border-ink/20">
      <div className="p-5 border-b border-ink/10 bg-paper/30 flex justify-between items-center">
        <h2 className="text-xl font-serif font-bold text-ink flex items-center gap-2">
          <Activity className="w-5 h-5 text-chloro" />
          {telemetryContent.title}
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-widest text-ink/50 bg-paper px-2 py-1 border border-ink/20">
          {telemetryContent.network}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono text-sm">
          <thead className="bg-paper/50 border-b border-ink/20 text-ink/60 text-[10px] uppercase tracking-wider">
            <tr>
              <th className="px-5 py-3 font-bold">
                {telemetryContent.headers.sensorId}
              </th>
              <th className="px-5 py-3 font-bold">
                {telemetryContent.headers.type}
              </th>
              <th className="px-5 py-3 font-bold">
                {telemetryContent.headers.battery}
              </th>
              <th className="px-5 py-3 font-bold">
                {telemetryContent.headers.signal}
              </th>
              <th className="px-5 py-3 font-bold">
                {telemetryContent.headers.lastPing}
              </th>
              <th className="px-5 py-3 font-bold">
                {telemetryContent.headers.status}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            <tr>
              <td
                colSpan={6}
                className="px-5 py-8 text-center text-ink/50 text-xs"
              >
                {locale.ui.configuration.sensors.noSensors}
              </td>
              </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
