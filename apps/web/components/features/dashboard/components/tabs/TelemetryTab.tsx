// apps/web/components/features/dashboard/components/tabs/TelemetryTab.tsx
"use client";

import { Activity, Battery, Signal } from "lucide-react";
import { TELEMETRY_MOCK_SENSORS } from "@sikelia-soil/core";
import { useTranslations } from "@/i18n/LocaleProvider";

export function TelemetryTab() {
  const telemetryContent = useTranslations().ui.telemetry;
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
            {TELEMETRY_MOCK_SENSORS.map((sensor) => (
              <tr
                key={sensor.id}
                className="hover:bg-paper/30 transition-colors"
              >
                <td className="px-5 py-4 text-ink font-bold">{sensor.id}</td>
                <td className="px-5 py-4 text-ink/70">{sensor.typeKey}</td>
                <td className="px-5 py-4">
                  <span
                    className={`flex items-center gap-1 ${sensor.battery < 20 ? "text-red-500" : "text-chloro"}`}
                  >
                    <Battery className="w-3 h-3" /> {sensor.battery}%
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`flex items-center gap-1 ${
                      sensor.signal < -100
                        ? "text-ink/40"
                        : sensor.signal < -60
                          ? "text-solar"
                          : "text-chloro"
                    }`}
                  >
                    <Signal className="w-3 h-3" /> {sensor.signal} dBm
                  </span>
                </td>
                <td className="px-5 py-4 text-ink/50">
                  {telemetryContent.ping[
                    sensor.ping.unit as keyof typeof telemetryContent.ping
                  ]
                    .replace("{minutes}", String(sensor.ping.val))
                    .replace("{hours}", String(sensor.ping.val))}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`px-2 py-0.5 border text-[10px] uppercase font-bold ${
                      sensor.status === "online"
                        ? "border-chloro/30 bg-chloro/5 text-chloro"
                        : "border-solar/30 bg-solar/5 text-solar"
                    }`}
                  >
                    {
                      telemetryContent.status[
                        sensor.status as keyof typeof telemetryContent.status
                      ]
                    }
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
