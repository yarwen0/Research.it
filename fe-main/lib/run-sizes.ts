export type SpeedMode = "fast" | "medium" | "slow";

/**
 * The three run sizes. Times are rough, scaled from a measured 50-paper run
 * on the free host (about 30 minutes); a warm or local API is faster.
 */
export const RUN_SIZES: Record<
  SpeedMode,
  { label: string; num_topics: number; papers_per_topic: number; estimate: string }
> = {
  fast: { label: "Quick", num_topics: 2, papers_per_topic: 2, estimate: "about 5 min" },
  medium: { label: "Standard", num_topics: 5, papers_per_topic: 5, estimate: "15 to 20 min" },
  slow: { label: "Thorough", num_topics: 10, papers_per_topic: 5, estimate: "about 30 min" },
};

export const SPEED_MODES: SpeedMode[] = ["fast", "medium", "slow"];

export function sizeLabel(mode: SpeedMode | undefined): string {
  return RUN_SIZES[mode ?? "fast"]?.label ?? "Quick";
}
