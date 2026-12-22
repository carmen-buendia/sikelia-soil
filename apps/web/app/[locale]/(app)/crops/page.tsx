// apps/web/app/(app)/crops/page.tsx
"use client";

import { useState } from "react";
import { useCropSystemsContext } from "@/components/features/crops/CropSystemsProvider";
import { SystemTab } from "@/components/features/crops/tabs/SystemTab";
import { ObservationsTab } from "@/components/features/crops/tabs/ObservationsTab";
import { AnalyticsTab } from "@/components/features/crops/tabs/AnalyticsTab";
import { SystemFormModal } from "@/components/features/crops/SystemFormModal";
import { Sentinel2Block } from "@/components/features/crops/Sentinel2Block";
import { Button, DataCard } from "@sikelia-soil/ui";
import {
  ArrowLeft,
  Plus,
  LayoutGrid,
  Droplets,
  Activity,
  ChevronRight,
  Pencil,
} from "lucide-react";
import type { CropSystem } from "@sikelia-soil/core";
import type { CropsViewMode } from "@/components/features/crops";
import {
  formatCropMetric,
  formatCropMoisture,
} from "@/components/features/crops";
import { useTranslations } from "@/i18n/LocaleProvider";

export default function CropsPage() {
  const cropsContent = useTranslations().content.cropsPage;
  const { systems } = useCropSystemsContext();

  const [viewMode, setViewMode] = useState<CropsViewMode>("directory");
  const [activeTab, setActiveTab] = useState<string>("observations");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [systemToEdit, setSystemToEdit] = useState<CropSystem | undefined>(
    undefined,
  );

  const handleOpenSystem = (id: string) => {
    setActiveTab(id);
    setViewMode("detail");
  };

  const handleBackToDirectory = () => {
    setViewMode("directory");
    setActiveTab("observations");
  };

  const handleCreate = () => {
    setSystemToEdit(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (e: React.MouseEvent, system: CropSystem) => {
    e.stopPropagation();
    setSystemToEdit(system);
    setIsModalOpen(true);
  };

  // --- VISTA 1: DIRECTORIO DE ZONAS ---
  if (viewMode === "directory") {
    return (
      <div className="max-w-7xl mx-auto space-y-8 pb-12">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-ink/20 pb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-chloro/10 border border-chloro/20 flex items-center justify-center text-xl">
                <LayoutGrid className="w-6 h-6 text-chloro" />
              </div>
              <div>
                <h1 className="text-3xl font-serif font-bold text-ink">
                  {cropsContent.title}
                </h1>
                <p className="font-mono text-xs uppercase tracking-widest text-chloro font-bold mt-1">
                  {cropsContent.directoryTitle}
                </p>
              </div>
            </div>
            <Button
              variant="cta"
              className="flex items-center gap-2"
              onClick={handleCreate}
            >
              <Plus className="w-4 h-4" /> {cropsContent.addSystem}
            </Button>
          </div>
          <p className="font-sans text-base text-ink/70 max-w-2xl">
            {cropsContent.description}
          </p>
        </div>
        <Sentinel2Block
          title={cropsContent.sentinelTitle}
          variant="card"
        />
        {systems.length === 0 ? (
          <DataCard className="p-12 text-center border-dashed border-ink/20">
            <p className="font-mono text-sm text-ink/50">
              {cropsContent.emptySystems}
            </p>
          </DataCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {systems.map((system) => (
              <DataCard
                key={system.id}
                className="p-6 flex flex-col hover:border-chloro/50 hover:shadow-md transition-all cursor-pointer group relative"
                onClick={() => handleOpenSystem(system.id)}
              >
                <div className="absolute top-4 right-12 text-ink/30 group-hover:text-chloro group-hover:translate-x-1 transition-all">
                  <ChevronRight className="w-5 h-5" />
                </div>

                <button
                  onClick={(e) => handleEdit(e, system)}
                  className="absolute top-4 right-4 p-1 text-ink/30 hover:text-solar transition-colors"
                  title={cropsContent.editZone}
                >
                  <Pencil className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-3 mb-4 pr-14">
                  <span className="text-3xl">{system.icon}</span>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-ink group-hover:text-chloro transition-colors">
                      {system.name}
                    </h3>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-ink/50">
                      {system.template}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-auto pt-4 border-t border-ink/10">
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] uppercase text-ink/50 flex items-center gap-1">
                      <Activity className="w-3 h-3" /> {cropsContent.shiLabel}
                    </span>
                    <span className="font-mono text-lg font-bold text-ink">
                      {formatCropMetric(system.metrics.shi)}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] uppercase text-ink/50 flex items-center gap-1">
                      <Droplets className="w-3 h-3" />{" "}
                      {cropsContent.moistureLabel}
                    </span>
                    <span className="font-mono text-lg font-bold text-ink">
                      {formatCropMoisture(system.metrics.moisture)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-ink/10 flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink/40">
                    {cropsContent.viewAnalytics}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-chloro uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    {cropsContent.enterButton}
                  </span>
                </div>
              </DataCard>
            ))}
          </div>
        )}

        {isModalOpen && (
          <SystemFormModal
            systemToEdit={systemToEdit}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </div>
    );
  }

  const tabs = [
    ...systems.map((s) => ({ id: s.id, label: s.name, icon: s.icon })),
    { id: "observations", label: cropsContent.tabs.observations, icon: "🔬" },
    { id: "analytics", label: cropsContent.tabs.analytics, icon: "📈" },
  ];

  const activeSystem = systems.find((s) => s.id === activeTab);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col gap-4 border-b border-ink/20 pb-6">
        <div className="flex items-center gap-4 flex-wrap">
          <Button
            variant="bare"
            onClick={handleBackToDirectory}
            className="!rounded-none hover:scale-100 text-ink/60 hover:text-ink flex items-center gap-2 px-0"
          >
            <ArrowLeft className="w-4 h-4" /> {cropsContent.backToDirectory}
          </Button>
        </div>
        <div className="flex items-center gap-4 flex-wrap mt-2">
          <div className="w-12 h-12 bg-chloro/10 border border-chloro/20 flex items-center justify-center text-xl">
            🌱
          </div>
          <div>
            <h1 className="text-3xl font-serif font-bold text-ink">
              {cropsContent.title}
            </h1>
            <p className="font-mono text-xs uppercase tracking-widest text-chloro font-bold mt-1">
              {cropsContent.badge}
            </p>
          </div>
        </div>
        <p className="font-sans text-base text-ink/70 max-w-2xl">
          {cropsContent.description}
        </p>
      </div>

      <div className="flex flex-wrap gap-0 border-b border-ink/20">
        {tabs.map((tab) => {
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
              {tab.label}
            </Button>
          );
        })}
      </div>

      <div className="pt-2">
        {activeSystem && <SystemTab system={activeSystem} />}
        {activeTab === "observations" && <ObservationsTab />}
        {activeTab === "analytics" && <AnalyticsTab />}
      </div>
    </div>
  );
}
