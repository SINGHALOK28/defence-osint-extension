/**
 * POPUP INTERFACE
 * Main script for the extension popup UI.
 * Retrieves threat analysis results from Chrome storage and displays them to the user.
 * Handles rendering of threat level, score, summary, entities, and indicators.
 */
chrome.storage.local.get("threatResult", data => {
  const summaryEl = document.getElementById("summary");
  const scoreEl = document.getElementById("score");

  // Check if threat analysis results are available
  if (!data.threatResult) {
    summaryEl.innerText = "Analysis not ready. Reload the page and open the extension again.";
    scoreEl.innerText = "-";
    return;
  }

  const r = data.threatResult;

  /**
   * THREAT LEVEL DISPLAY
   * Creates and displays a visual badge showing the threat level (HIGH, MEDIUM, LOW)
   * The badge is color-coded based on the threat level for quick visual assessment.
   */
  const badge = document.createElement("div");
  badge.className = `level ${r.level}`;
  badge.innerText = `Threat Level: ${r.level}`;
  document.getElementById("levelBadge").appendChild(badge);

  // Display the numerical threat score
  scoreEl.innerText = r.score;

  // Display the threat summary, preserving HTML formatting for highlighted entities
  summaryEl.innerHTML = r.summary; // use innerHTML for bold entities
  
  // Apply special visual styling to highlighted entities in the summary
  const boldElements = summaryEl.querySelectorAll('b');
  boldElements.forEach(boldEl => {
    boldEl.style.backgroundColor = '#fff3cd';
    boldEl.style.padding = '1px 4px';
    boldEl.style.borderRadius = '3px';
    boldEl.style.fontWeight = 'bold';
  });

  /**
   * STRATEGIC ENTITIES DISPLAY
   * Renders detected strategic entities in a visually appealing format.
   * Shows either a list of entities or a message if no entities were detected.
   */
  const entDiv = document.getElementById("entities");
  entDiv.innerHTML = "";
  if (r.entities.length === 0) {
    entDiv.innerHTML = "<em>No strategic entities detected.</em>";
  } else {
    r.entities.forEach(e => {
      const span = document.createElement("span");
      span.className = "entity-tag";
      span.innerHTML = `<i class="entity-icon">📍</i> ${e}`;
      entDiv.appendChild(span);
    });
  }

  /**
   * THREAT INDICATORS DISPLAY
   * Shows a table of specific threat keywords detected in the text with their weights.
   * This provides explainable AI insights into how the threat level was determined.
   */
  const table = document.getElementById("indicators");
  table.innerHTML = "";
  if (r.indicators.length === 0) {
    table.innerHTML = "<tr><td colspan='2'>No threat indicators detected</td></tr>";
  } else {
    r.indicators.forEach(i => {
      const row = document.createElement("tr");
      row.innerHTML = `<td>${i.keyword}</td><td>${i.weight}</td>`;
      table.appendChild(row);
    });
  }
});
