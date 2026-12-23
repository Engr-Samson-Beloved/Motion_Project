const stopWords = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "before",
  "behind",
  "beside",
  "between",
  "by",
  "for",
  "from",
  "in",
  "into",
  "near",
  "of",
  "on",
  "or",
  "over",
  "the",
  "through",
  "to",
  "under",
  "with",
]);

const sceneTokens = (scene) =>
  new Set(
    String(scene || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2 && !stopWords.has(word)),
  );

const jaccardSimilarity = (first, second) => {
  if (!first.size || !second.size) return 0;
  let intersection = 0;
  for (const word of first) if (second.has(word)) intersection += 1;
  return intersection / (first.size + second.size - intersection);
};

export function measureSceneDiversity(scenes, nearDuplicateThreshold = 0.68) {
  const tokenSets = (Array.isArray(scenes) ? scenes : []).map(sceneTokens);
  const pairs = [];
  let maxTokenOverlap = 0;
  for (let first = 0; first < tokenSets.length; first += 1) {
    for (let second = first + 1; second < tokenSets.length; second += 1) {
      const similarity = jaccardSimilarity(tokenSets[first], tokenSets[second]);
      maxTokenOverlap = Math.max(maxTokenOverlap, similarity);
      if (similarity >= nearDuplicateThreshold)
        pairs.push({ firstScene: first + 1, secondScene: second + 1, similarity: Number(similarity.toFixed(2)) });
    }
  }
  return {
    maxTokenOverlap: Number(maxTokenOverlap.toFixed(2)),
    possibleNearDuplicatePairs: pairs,
    threshold: nearDuplicateThreshold,
    note: "Lexical overlap is a review signal; it cannot judge visual composition or story quality by itself.",
  };
}
