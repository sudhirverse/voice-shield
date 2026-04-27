// Simple AI logic to calculate confidence of a panic/emergency situation
// Returns a score between 0 and 1

const URGENT_KEYWORDS = [
  "help", "danger", "bachao", "karo", "police", "sos", "save"
];

export const calculatePanicScore = (transcript: string): number => {
  if (!transcript) return 0;
  
  const lowerText = transcript.toLowerCase();
  const words = lowerText.split(/\s+/);
  
  let score = 0;
  
  // 1. Keyword matching
  let keywordMatches = 0;
  URGENT_KEYWORDS.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      keywordMatches++;
    }
  });
  
  if (keywordMatches > 0) {
    score += 0.5 + (Math.min(keywordMatches, 3) * 0.1); 
  }

  // 2. Detect repetition (e.g. "help help help")
  const wordCounts: Record<string, number> = {};
  words.forEach(w => {
    wordCounts[w] = (wordCounts[w] || 0) + 1;
  });
  
  const maxRepetition = Math.max(...Object.values(wordCounts));
  if (maxRepetition >= 3 && keywordMatches > 0) {
    score += 0.2; // High panic indicator
  }

  // 3. Fast speech segment indicator (often short words combined with keywords)
  // Real speed detection requires audio duration, but we approximate via density of words
  if (words.length > 5 && keywordMatches > 0) {
    score += 0.1;
  }

  return Math.min(score, 1.0);
};
