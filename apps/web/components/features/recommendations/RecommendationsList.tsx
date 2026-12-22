// apps/web/components/features/recommendations/RecommendationsList.tsx
"use client";

import { useMemo, useState } from "react";
import { RecommendationCard } from "./RecommendationCard";
import { Button, DataCard } from "@sikelia-soil/ui";
import { useTranslations } from "@/i18n/LocaleProvider";
import {
  countRecommendations,
  filterAndSortRecommendations,
  type PriorityFilter,
  type RecommendationsListProps,
  type TopicFilter,
} from "./recommendations.utils";

export function RecommendationsList({
  recommendations,
  onAction,
  highlightId,
}: RecommendationsListProps) {
  const recommendationsContent = useTranslations().ui.recommendations;
  const [topicFilter, setTopicFilter] = useState<TopicFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");

  const filtered = useMemo(
    () =>
      filterAndSortRecommendations(
        recommendations,
        topicFilter,
        priorityFilter,
      ),
    [recommendations, topicFilter, priorityFilter],
  );

  const counts = useMemo(
    () => countRecommendations(recommendations),
    [recommendations],
  );

  return (
    <div className="space-y-6">
      {/* Filters */}
      <DataCard className="p-4 flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold text-ink/50 uppercase tracking-wider">
            {recommendationsContent.topic}:
          </span>
          {(["all", "soil", "water"] as TopicFilter[]).map((topic) => (
            <Button
              key={topic}
              variant="bare"
              size="none"
              onClick={() => setTopicFilter(topic)}
              className={`!rounded-none hover:!scale-100 px-3 py-1 font-mono text-xs uppercase tracking-wider font-bold border transition-colors ${
                topicFilter === topic
                  ? "bg-ink text-paper border-ink"
                  : "bg-transparent text-ink/60 border-ink/20 hover:bg-paper"
              }`}
            >
              {
                recommendationsContent[
                  topic as keyof typeof recommendationsContent
                ]
              }{" "}
              (
              {topic === "all"
                ? counts.total
                : topic === "soil"
                  ? counts.soil
                  : counts.water}
              )
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold text-ink/50 uppercase tracking-wider">
            {recommendationsContent.priority}:
          </span>
          {(
            [
              "all",
              "urgent",
              "high",
              "medium",
              "low",
              "info",
            ] as PriorityFilter[]
          ).map((p) => (
            <Button
              key={p}
              variant="bare"
              size="none"
              onClick={() => setPriorityFilter(p)}
              className={`!rounded-none hover:!scale-100 px-3 py-1 font-mono text-xs uppercase tracking-wider font-bold border transition-colors ${
                priorityFilter === p
                  ? "bg-ink text-paper border-ink"
                  : "bg-transparent text-ink/60 border-ink/20 hover:bg-paper"
              }`}
            >
              {recommendationsContent[p as keyof typeof recommendationsContent]}
            </Button>
          ))}
        </div>

        {counts.urgent > 0 && (
          <span className="ml-auto font-mono text-xs font-bold text-red-500 uppercase tracking-wider flex items-center gap-1 bg-red-500/10 px-2 py-1 border border-red-500/20">
            ⚠️{" "}
            {recommendationsContent.urgentCount.replace(
              "{count}",
              String(counts.urgent),
            )}
          </span>
        )}
      </DataCard>

      {/* List */}
      {filtered.length === 0 ? (
        <DataCard className="p-12 text-center bg-card">
          <p className="font-mono text-sm uppercase tracking-widest text-ink/40">
            {recommendationsContent.empty}
          </p>
        </DataCard>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map((rec) => (
            <RecommendationCard
              key={rec.id}
              recommendation={rec}
              onAction={onAction}
              highlightId={highlightId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
