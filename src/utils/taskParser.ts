/**
 * Utility to split a single string of spoken text into multiple tasks.
 * It detects task boundaries based on common conjunctions and delimiters.
 * 
 * Example:
 * "Buy groceries and call mom then wash my car" -> ["Buy groceries", "Call mom", "Wash my car"]
 */
export function parseTasksFromSpeech(speechText: string): string[] {
  if (!speechText || typeof speechText !== 'string') {
    return [];
  }

  // Normalize text by replacing multiple spaces/tabs/newlines with a single space
  let cleanText = speechText.trim().replace(/\s+/g, ' ');

  // Define split indicators (ordered by priority/pattern type)
  // We use regex with word boundaries (\b) for conjunctions so we don't match parts of words (e.g. "brand" or "thence")
  const delimiters = [
    /\s+and\s+/gi,
    /\s+then\s+/gi,
    /\s+also\s+/gi,
    /\s+plus\s+/gi,
    /,/g,
    /;/g,
  ];

  // Replace delimiters with a uniform placeholder character '|'
  let normalizedText = cleanText;
  for (const delimiter of delimiters) {
    normalizedText = normalizedText.replace(delimiter, '|');
  }

  // Split by the placeholder
  const rawTasks = normalizedText.split('|');

  // Clean, capitalize, and filter tasks
  return rawTasks
    .map(task => {
      const trimmed = task.trim();
      if (!trimmed) return '';
      // Capitalize the first letter
      return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    })
    .filter(Boolean);
}
