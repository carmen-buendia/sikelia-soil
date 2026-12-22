// apps/web/components/features/soil-health/tabs/BioindicatorsTab.tsx
"use client";

import { useState } from "react";
import type { CropSystem } from "@sikelia-soil/core";
import { DataCard, Button } from "@sikelia-soil/ui";
import { Info, PenLine, Leaf, Bug, CloudRain, FileText } from "lucide-react";
import { useCropSystemsContext } from "@/components/features/crops/CropSystemsProvider";
import {
  createBioindicatorObservation,
  type BioindicatorCategory,
} from "./bioindicators.utils";
import { formatObservationDate } from "@/components/features/crops/tabs/observations.utils";
import { useLocale, useTranslations } from "@/i18n/LocaleProvider";

export function BioindicatorsTab({ systems }: { systems: CropSystem[] }) {
  const language = useLocale();
  const bioindicatorsContent = useTranslations().content.soilHealthTabs.bioindicators;
  const categoryConfig = {
    fungi: {
      label: bioindicatorsContent.categoryFungi,
      icon: Leaf,
      color: "text-chloro bg-chloro/10 border-chloro/20",
    },
    pest: {
      label: bioindicatorsContent.categoryPest,
      icon: Bug,
      color: "text-solar bg-solar/10 border-solar/20",
    },
    weather: {
      label: bioindicatorsContent.categoryWeather,
      icon: CloudRain,
      color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
    other: {
      label: bioindicatorsContent.categoryOther,
      icon: FileText,
      color: "text-ink/60 bg-ink/5 border-ink/20",
    },
  };
  const { updateSystem } = useCropSystemsContext();

  const [selectedSystemId, setSelectedSystemId] = useState<string>(
    systems[0]?.id || "",
  );
  const [note, setNote] = useState("");
  const [category, setCategory] = useState<BioindicatorCategory>("fungi");

  const systemsWithObservations = systems.filter(
    (s) => s.observations && s.observations.length > 0,
  );

  const handleAddNote = () => {
    if (!note.trim() || !selectedSystemId) return;

    const system = systems.find((s) => s.id === selectedSystemId);
    if (!system) return;

    const newObservation = createBioindicatorObservation(
      selectedSystemId,
      note,
      category,
      bioindicatorsContent.fieldJournal || "Diario de campo",
      crypto.randomUUID(),
    );

    updateSystem(selectedSystemId, {
      observations: [...(system.observations || []), newObservation],
    });
    setNote("");
  };

  return (
    <div className="space-y-8">
      {/* Intro */}
      <DataCard className="p-6">
        <h2 className="text-xl font-serif font-bold text-ink mb-2">
          {bioindicatorsContent.title}
        </h2>
        <p className="font-sans text-sm text-ink/70">
          {bioindicatorsContent.description}
        </p>
      </DataCard>

      <DataCard className="p-6 border-chloro/30 bg-chloro/5">
        <h3 className="font-mono text-xs uppercase tracking-wider font-bold text-chloro mb-4 flex items-center gap-2">
          <PenLine className="w-4 h-4" /> {bioindicatorsContent.addNote}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <div className="md:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-ink/60 mb-1">
              {bioindicatorsContent.zone}
            </label>
            <select
              value={selectedSystemId}
              onChange={(e) => setSelectedSystemId(e.target.value)}
              className="w-full bg-card border border-ink/20 p-2 text-sm text-ink focus:outline-none focus:border-chloro"
            >
              {systems.length === 0 && (
                <option value="">{bioindicatorsContent.noSystems}</option>
              )}
              {systems.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-ink/60 mb-1">
              {bioindicatorsContent.findingType}
            </label>
            <div className="flex gap-2">
              {(
                Object.keys(categoryConfig) as Array<
                  keyof typeof categoryConfig
                >
              ).map((key) => {
                const Icon = categoryConfig[key].icon;
                const isSelected = category === key;
                return (
                  <button
                    key={key}
                    onClick={() => setCategory(key)}
                    className={`flex-1 flex items-center justify-center gap-1 py-2 border text-xs font-mono uppercase tracking-wider font-bold transition-colors ${
                      isSelected
                        ? categoryConfig[key].color
                        : "bg-card border-ink/20 text-ink/40 hover:bg-paper"
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span className="hidden sm:inline">
                      {categoryConfig[key].label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={bioindicatorsContent.placeholder}
            className="flex-1 bg-card border border-ink/20 p-3 text-sm text-ink focus:outline-none focus:border-chloro"
            onKeyDown={(e) => e.key === "Enter" && handleAddNote()}
          />
          <Button
            variant="cta"
            onClick={handleAddNote}
            className="px-6 py-3 text-sm whitespace-nowrap"
          >
            {bioindicatorsContent.saveNote}
          </Button>
        </div>
      </DataCard>

      {systemsWithObservations.length === 0 ? (
        <DataCard className="p-12 text-center border-dashed border-ink/20">
          <Info className="w-8 h-8 text-ink/30 mx-auto mb-3" />
          <p className="font-mono text-sm text-ink/50">
            {bioindicatorsContent.emptyJournal}
          </p>
        </DataCard>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {systemsWithObservations.map((system) => (
            <DataCard key={system.id} className="p-5 flex flex-col">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-ink/10">
                <span className="text-2xl">{system.icon}</span>
                <div>
                  <h3 className="font-serif font-bold text-ink">
                    {system.name}
                  </h3>
                  <p className="font-mono text-[10px] uppercase text-ink/50">
                    {system.template}
                  </p>
                </div>
              </div>

              <div className="space-y-3 flex-1">
                {system.observations?.map((obs) => {
                  const catConfig =
                    categoryConfig[
                      obs.category as keyof typeof categoryConfig
                    ] || categoryConfig.other;
                  const CatIcon = catConfig.icon;

                  return (
                    <div
                      key={obs.id}
                      className="bg-paper/50 border border-ink/10 p-3 relative group"
                    >
                      <div
                        className={`inline-flex items-center gap-1 px-2 py-0.5 border text-[9px] font-mono uppercase font-bold mb-2 ${catConfig.color}`}
                      >
                        <CatIcon className="w-3 h-3" /> {catConfig.label}
                      </div>

                      <p className="font-sans text-sm text-ink/80">
                        {obs.text}
                      </p>

                      <p className="font-mono text-[9px] uppercase tracking-wider text-ink/40 mt-2">
                        {[obs.meta?.source, formatObservationDate(obs.meta?.date, language)]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  );
                })}
              </div>
            </DataCard>
          ))}
        </div>
      )}
    </div>
  );
}
