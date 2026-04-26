import nlp from 'compromise';

/**
 * Capitalizes the first letter of each sentence and ensures a period at the end.
 */
export const basicFix = (text) => {
  if (!text) return '';
  // Simple regex-based sentence splitting as fallback/supplement
  let sentences = text.split(/(?<=[.!?])\s+/);
  
  return sentences.map(s => {
    let t = s.trim();
    if (!t) return '';
    // Capitalize first letter
    t = t.charAt(0).toUpperCase() + t.slice(1);
    // Add default period if no punctuation
    if (!/[.!?]$/.test(t)) {
      t += '.';
    }
    return t;
  }).join(' ');
};

/**
 * Advanced heuristic punctuation and spacing.
 */
export const enhanceText = (text) => {
  if (!text || !text.trim()) return { text: text || '', tone: 'neutral' };

  const trimmed = text.trim();

  // Detect questions
  const questionWords = /\b(why|what|how|is|are|do|does|can|should|will|who|where|when|could|would)\b/i;
  // Detect excitement
  const excitementWords = /\b(really|very|amazing|wow|great|awesome|incredible|unbelievable|excellent)\b/i;
  // Detect aggressive/negative
  const negativeWords = /\b(bad|stupid|hate|idiot|wrong|terrible|awful|pathetic|useless)\b/i;

  // Split by existing punctuation or just take as one if none
  let segments = trimmed.split(/(?<=[.!?])\s+/);
  
  let formattedSegments = segments.map(s => {
    let t = s.trim();
    if (!t) return '';

    // Remove existing trailing punctuation for re-evaluation if it's just a single char or basic
    // But if they have multiple like "!!!", maybe keep it? Let's stay simple.
    let hasPunctuation = /[.!?]$/.test(t);
    let content = t.replace(/[.!?]+$/, '');
    
    // Capitalize
    content = content.charAt(0).toUpperCase() + content.slice(1);

    if (hasPunctuation) {
      return content + t.match(/[.!?]+$/)[0];
    }

    // Apply heuristics
    if (questionWords.test(content)) {
      return content + '?';
    } else if (excitementWords.test(content)) {
      return content + '!';
    } else {
      return content + '.';
    }
  });

  let finalText = formattedSegments.join(' ')
    .replace(/\s+/g, ' ');

  // Tone detection
  let tone = 'neutral';
  if (finalText.includes('?')) tone = 'question';
  else if (finalText.includes('!')) tone = 'excited';
  
  if (negativeWords.test(text)) tone = 'aggressive';

  console.log('[STT Enhancement]', { original: text, enhanced: finalText, tone });

  return {
    text: finalText,
    tone: tone
  };
};
