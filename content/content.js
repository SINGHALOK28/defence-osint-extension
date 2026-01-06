/**
 * THREAT KEYWORDS
 * These keywords are used to identify potential security threats in articles.
 * Each keyword has an associated weight that indicates its importance in threat assessment.
 * Higher weight = more significant threat indicator.
 */
const threatKeywords = {
  missile: 3,    // High threat indicator
  border: 2,     // Medium threat indicator
  military: 1,   // Low threat indicator
  drone: 2,      // Medium threat indicator
  airstrike: 3   // High threat indicator
};

/**
 * STRATEGIC ENTITIES
 * These are defence-related entities that the extension looks for in articles.
 * The list is organized into categories:
 * - Countries: Nation states relevant to defence intelligence
 * - Regions: Geopolitical regions of strategic importance
 * - Military Assets: Weapons systems and defence equipment
 * - Organizations: International defence organizations
 * - Military Formations: Armed forces branches and units
 * - Military Installations: Strategic locations and bases
 * - Military Units: Specific military organizational units
 */
const entitiesList = [
  // Countries
  "India", "Pakistan", "China", "Russia", "Ukraine", "Israel", "Iran", "North Korea", "South Korea",
  "Japan", "Taiwan", "Turkey", "Saudi Arabia", "Syria", "Afghanistan", "Iraq", "Libya",
  
  // Regions
  "Gaza", "West Bank", "Kashmir", "Ladakh", "South China Sea", "Spratly Islands", "Paracel Islands",
  "Crimea", "Donbas", "Kurdistan", "Sahel", "Balkans", "Baltics", "Persian Gulf",
  
  // Military Assets
  "S-400", "F-35", "F-16", "Su-35", "J-20", "Patriot", "Iron Dome", "Arrow-3",
  "Aegis", "THAAD", "S-300", "BrahMos", "Agni", "Babar", "Ra'ad",
  
  // Organizations
  "NATO", "WTO", "UN", "UNSC", "ASEAN", "SCO", "BRICS", "Quadrilateral Security Dialogue",
  
  // Military Formations
  "Navy", "Air Force", "Army", "Marines", "Special Forces", "Guard", "Militia",
  
  // Military Installations
  "Base", "Airbase", "Naval Base", "Bunker", "Outpost", "Checkpoint", "Garrison",
  
  // Military Units
  "Brigade", "Division", "Regiment", "Battalion", "Squadron", "Fleet", "Task Force"
];

/**
 * GET PAGE TEXT
 * Extracts the main content from the current web page while filtering out
 * navigation elements, headers, footers, and other non-content elements.
 * This ensures we analyze only the article content rather than the entire page.
 * @returns {string} The main text content of the page
 */
function getPageText() {
  const mainEl = document.querySelector(
    "#main-content, .story-body, .article-body, article"
  );

  let text = mainEl ? mainEl.innerText : document.body.innerText;

  const lines = text
    .split("\n")
    .map(l => l.trim())
    .filter(
      l =>
        l.length > 40 &&
        !/ALSO READ|READ ALSO|LIVE|Click here|Sign up/i.test(l)
    );

  return lines.join(". ");
}

/**
 * HIGHLIGHT ENTITIES
 * Highlights detected strategic entities on the current web page by wrapping them
 * in yellow spans to make them visually prominent to the user.
 * This provides immediate visual feedback about detected defence-related content.
 * @param {Array<string>} entities - List of detected strategic entities to highlight
 */
function highlightEntities(entities) {
  let html = document.body.innerHTML;

  // Sort entities by length (descending) to avoid partial replacements
  const sortedEntities = entities.sort((a, b) => b.length - a.length);

  sortedEntities.forEach(entity => {
    const regex = new RegExp(`\\b${entity}\\b`, "gi");
    html = html.replace(
      regex,
      `<span style="background-color: yellow; font-weight: bold;">${entity}</span>`
    );
  });

  document.body.innerHTML = html;
}

/**
 * GET KEY SENTENCE
 * Identifies the most relevant sentence in the text that contains both threat keywords
 * and strategic entities. This function scores sentences based on their content
 * to extract the most informative sentence for the threat summary.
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

    // Keyword scoring
    keywords.forEach(k => {
      if (lower.includes(k)) score += 2;
    });

    // Entity scoring
    entities.forEach(e => {
      if (lower.includes(e.toLowerCase())) score += 3;
    });

    // Bonus: if sentence contains multiple keywords/entities
    const keywordCount = keywords.filter(k => lower.includes(k)).length;
    const entityCount = entities.filter(e => lower.includes(e.toLowerCase())).length;
    score += keywordCount + entityCount;

    if (score > bestScore) {
      bestScore = score;
      bestSentence = sentence;
    }
  });

  return bestSentence;
}

/**
 * CLASSIFY THREAT
 * Main function that performs threat classification on the provided text.
 * It analyzes the content for threat keywords and strategic entities,
 * calculates a threat score, determines threat level, and generates a summary.
 * @param {string} text - The text content to analyze for threats
 * @returns {Object} Threat analysis results including level, score, indicators, summary, and entities
 */
function classifyThreat(text) {
  const lowerText = text.toLowerCase();

  let totalScore = 0;
  let contributions = [];

  // Keyword scoring
  for (let key in threatKeywords) {
    if (lowerText.includes(key)) {
      const score = threatKeywords[key];
      totalScore += score;
      contributions.push({ keyword: key, weight: score });
    }
  }

  // Threat level
  let level = "LOW";
  if (totalScore >= 5) level = "HIGH";
  else if (totalScore >= 3) level = "MEDIUM";

  // Detect entities with improved matching
  let detectedEntities = [];
  const uniqueEntities = new Set();
  
  entitiesList.forEach(entity => {
    if (text.toLowerCase().includes(entity.toLowerCase())) {
      uniqueEntities.add(entity);
    }
  });
  
  detectedEntities = Array.from(uniqueEntities);

  // Generate dynamic summary
  let summary = "No significant security indicators found.";
  if (contributions.length > 0) {
    const keywordList = contributions.map(c => c.keyword);
    const keySentence = getKeySentence(text, keywordList, detectedEntities);

    if (keySentence) {
      // Highlight entities in summary
      summary = keySentence;
      detectedEntities.forEach(entity => {
        const regex = new RegExp(`\\b(${entity})\\b`, "gi");
        summary = summary.replace(
          regex,
          "<b>$1</b>"
        );
      });
    } else {
      const keywordsText = keywordList.slice(0, 2).join(" and ");
      const entityText =
        detectedEntities.length > 0
          ? ` involving ${detectedEntities.slice(0, 3).join(", ")}`
          : "";
      summary = `The article discusses ${keywordsText}${entityText}, indicating potential defence or geopolitical relevance.`;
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

/**
 * EXECUTION PIPELINE
 * Main execution flow of the content script:
 * 1. Extract text from the current page
 * 2. Analyze the text for threats and strategic entities
 * 3. Store results in Chrome's local storage for the popup to access
 * 4. Highlight detected entities on the page for visual feedback
 */
const pageText = getPageText();
const result = classifyThreat(pageText);

// Save analysis results to Chrome storage so the popup can access them
chrome.storage.local.set({ threatResult: result }, () => {
  console.log("Threat analysis saved:", result);
});

// Highlight detected strategic entities on the current page
highlightEntities(result.entities);
