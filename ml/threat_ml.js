/**
 * THREAT KEYWORDS WITH WEIGHTS
 * Defines keywords that indicate potential security threats in content.
 * Each keyword has an associated numerical weight representing its significance.
 * Higher weights indicate more serious threat indicators.
 * Used by the classification algorithm to assess content risk level.
 */
const threatKeywords = {
  missile: 3,    // High threat indicator
  border: 2,     // Medium threat indicator
  military: 1,   // Low threat indicator
  drone: 2,      // Medium threat indicator
  airstrike: 3   // High threat indicator
};

/**
 * STRATEGIC ENTITIES LIST
 * Contains names of countries, regions, and other strategic entities relevant to defence intelligence.
 * The algorithm searches for these entities in the text to identify geopolitical context.
 * These are key indicators for defence-related content analysis.
 */
const entitiesList = [
  "India",
  "Pakistan",
  "China",
  "Russia",
  "Ukraine",
  "Israel",
  "Gaza",
  "Ladakh",
  "Taiwan",
  "South China Sea"
];

/**
 * GET KEY SENTENCE
 * Selects the most informative sentence from the text that contains relevant keywords and entities.
 * Scores sentences based on how many threat keywords and strategic entities they contain.
 * Returns the highest-scoring sentence to be used in the threat summary.
 * @param {string} text - The full text to analyze
 * @param {Array<string>} keywords - Threat keywords detected in the text
 * @param {Array<string>} entities - Strategic entities detected in the text
 * @returns {string} The most relevant sentence from the text
 */
function getKeySentence(text, keywords, entities) {
  const sentences = text
    .replace(/\n/g, " ")
    .split(".")
    .map(s => s.trim())
    .filter(s => s.length > 40);

  let bestSentence = "";
  let bestScore = 0;

  sentences.forEach(sentence => {
    let score = 0;
    const lower = sentence.toLowerCase();

    keywords.forEach(k => {
      if (lower.includes(k)) score += 2;
    });

    entities.forEach(e => {
      if (lower.includes(e.toLowerCase())) score += 3;
    });

    if (score > bestScore) {
      bestScore = score;
      bestSentence = sentence;
    }
  });

  return bestSentence;
}

/**
 * CLASSIFY THREAT
 * Main function that analyzes text content to identify potential security threats.
 * Processes the text to detect threat keywords and strategic entities,
 * calculates a threat score, determines threat level, and generates a summary.
 * @param {string} text - The text content to analyze for threats
 * @returns {Object} Threat analysis results including level, score, indicators, summary, and entities
 */
function classifyThreat(text) {
  const lowerText = text.toLowerCase();

  let totalScore = 0;
  let contributions = [];

  for (let key in threatKeywords) {
    if (lowerText.includes(key)) {
      const score = threatKeywords[key];
      totalScore += score;
      contributions.push({ keyword: key, weight: score });
    }
  }

  let level = "LOW";
  if (totalScore >= 5) level = "HIGH";
  else if (totalScore >= 3) level = "MEDIUM";

  let detectedEntities = [];
  entitiesList.forEach(entity => {
    if (lowerText.includes(entity.toLowerCase())) {
      detectedEntities.push(entity);
    }
  });

  // Article-aware summary
  let summary = "No significant security indicators found.";
  if (contributions.length > 0) {
    const keywordList = contributions.map(c => c.keyword);
    const keySentence = getKeySentence(text, keywordList, detectedEntities);

    if (keySentence) {
      summary = keySentence + ".";
    } else {
      const keywordsText = keywordList.slice(0, 2).join(" and ");
      const entityText =
        detectedEntities.length > 0
          ? ` involving ${detectedEntities.slice(0, 2).join(" and ")}`
          : "";
      summary =
        `The article discusses ${keywordsText}${entityText}, indicating potential defence or geopolitical relevance.`;
    }
  }

  return {
    level,
    score: totalScore,
    indicators: contributions,
    summary,
    entities: detectedEntities
  };
}
