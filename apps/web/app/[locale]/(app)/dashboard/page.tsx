// apps/web/app/(app)/dashboard/page.tsx
"use client";

import { useState } from "react";
import { Button } from "@sikelia-soil/ui";
import {
  DASHBOARD_TABS,
  type DashboardTabId,
} from "@/components/features/dashboard";
import { useTranslations } from "@/i18n/LocaleProvider";

export default function HomePage() {
  const locale = useTranslations();
  const appContent = locale.ui.app;
  const dashboardContent = locale.ui.dashboard;
  const [activeTab, setActiveTab] = useState<DashboardTabId>("summary");
  const activeTabDefinition =
    DASHBOARD_TABS.find((tab) => tab.id === activeTab) ?? DASHBOARD_TABS[0];
  const ActiveTabContent = activeTabDefinition.content;

  return (
    <div className="flex flex-col gap-4 border-b border-ink/20 pb-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="w-12 h-12 bg-chloro/10 border border-chloro/20 flex items-center justify-center text-xl">
            🌿
          </div>
          <div>
            <h1 className="text-3xl font-serif font-bold text-ink flex items-center gap-3">
              {appContent.name}
            </h1>
            <p className="font-mono text-xs uppercase tracking-widest text-chloro font-bold mt-1">
              {dashboardContent.subtitle}
            </p>
          </div>
        </div>
        <p className="font-sans text-base text-ink/70 max-w-2xl">
          {dashboardContent.description}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-0 border-b border-ink/20">
        {DASHBOARD_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Button
              key={tab.id}
              variant="bare"
              size="none"
              onClick={() => setActiveTab(tab.id)}
              className={`!rounded-none hover:!scale-100 flex items-center gap-2 px-5 py-3 font-mono text-xs uppercase tracking-widest font-bold transition-colors border-t border-x border-transparent -mb-[1px] ${
                isActive
                  ? "bg-card text-ink border-ink/20 border-b-card z-10"
                  : "text-ink/50 hover:text-ink hover:bg-paper/50"
              }`}
            >
              <span>{tab.icon}</span>
              {dashboardContent.tabs[tab.id]}
            </Button>
          );
        })}
      </div>

      {/* Contenido */}
      <div className="pt-2">
        <ActiveTabContent />
      </div>
    </div>
  );
}
