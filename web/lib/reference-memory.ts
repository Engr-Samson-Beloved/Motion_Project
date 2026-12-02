/** Generated approved-only examples. Rebuild with `npm run motion:memory`. */
export type MotionMemoryCard = {
  id: string;
  title: string;
  tags: string[];
  techniques: string;
  source: string;
};
export const APPROVED_MOTION_EXAMPLES: readonly MotionMemoryCard[] = [];
export const referenceMemoryPrompt = (query: string): string => {
  const terms = query.toLowerCase().match(/[a-z0-9]+/g) || [];
  const hits = APPROVED_MOTION_EXAMPLES.map((card) => ({
    card,
    score: terms.reduce(
      (sum, term) =>
        sum +
        (`${card.title} ${card.tags.join(" ")}`.toLowerCase().includes(term)
          ? 1
          : 0),
      0,
    ),
  }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  return hits.length
    ? `\nApproved reference techniques for this brief (adapt choreography; preserve this customer's brand and facts):\n${hits.map(({ card }) => `${card.id}: ${card.techniques}`).join("\n")}`
    : "";
};
