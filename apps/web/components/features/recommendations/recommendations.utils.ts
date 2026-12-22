import type {
  RecommendationItem,
  RecommendationPriority,
} from "@sikelia-soil/core";

export type TopicFilter = "all" | "soil" | "water";
export type PriorityFilter = "all" | RecommendationPriority;

export interface RecommendationsListProps {
  recommendations: RecommendationItem[];
  onAction?: (id: string) => void;
  highlightId?: string | null;
}

const PRIORITY_ORDER: Record<RecommendationPriority, number> = {
  urgent: 5,
  high: 4,
  medium: 3,
  low: 2,
  info: 1,
};

export function filterAndSortRecommendations(
  recommendations: RecommendationItem[],
  topicFilter: TopicFilter,
  priorityFilter: PriorityFilter,
) {
  return recommendations
    .filter((item) => topicFilter === "all" || item.topic === topicFilter)
    .filter(
      (item) => priorityFilter === "all" || item.priority === priorityFilter,
    )
    .slice()
    .sort((a, b) => {
      const priorityDifference =
        PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
      return priorityDifference !== 0
        ? priorityDifference
        : b.confidence - a.confidence;
    });
}

export function countRecommendations(recommendations: RecommendationItem[]) {
  return {
    total: recommendations.length,
    urgent: recommendations.filter((item) => item.priority === "urgent").length,
    soil: recommendations.filter((item) => item.topic === "soil").length,
    water: recommendations.filter((item) => item.topic === "water").length,
  };
}
