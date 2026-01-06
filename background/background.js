/**
 * BACKGROUND SCRIPT
 * Handles communication between different parts of the extension.
 * Imports ML threat classification functions and listens for messages from content scripts.
 * Processes threat analysis requests and manages data storage.
 */
importScripts("../ml/threat_ml.js");

/**
 * MESSAGE HANDLER
 * Listens for messages sent from content scripts or popup.
 * Specifically handles 'OSINT_ANALYZE' messages that contain text to analyze.
 * Responds with threat analysis results or errors.
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Message received:", message);
  
  /**
   * THREAT ANALYSIS REQUEST
   * Process messages requesting threat analysis of text content.
   * Performs validation, classification, and storage of results.
   */
  if (message.type === "OSINT_ANALYZE") {
    try {
      // Validate input text
      if (!message.text || message.text.trim().length === 0) {
        console.warn("Received empty text for analysis");
        sendResponse({ entities: [], summary: "No text to analyze" });
        return;
      }

      // Perform threat classification using ML module
      const result = classifyThreat(message.text);
      console.log("Threat analysis result:", result);

      // Validate classification result
      if (!result || typeof result !== 'object') {
        console.error("Invalid result from classifyThreat");
        sendResponse({ error: "Invalid analysis result" });
        return;
      }

      // Store results in Chrome's local storage for popup access
      chrome.storage.local.set({ threatResult: result }, () => {
        if (chrome.runtime.lastError) {
          console.error("Storage error:", chrome.runtime.lastError);
          sendResponse({ error: "Failed to store result" });
          return;
        }
        console.log("Result stored in chrome.storage.local");
        sendResponse({ entities: result.entities });
      });

      return true; // Required for asynchronous response
    } catch (error) {
      console.error("Error in threat analysis:", error);
      sendResponse({ error: error.message });
    }
  }
});
