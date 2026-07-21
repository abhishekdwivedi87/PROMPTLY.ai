export function buildFallbackAnswer(question) {
  const trimmed = (question || '').trim();
  if (!trimmed) {
    return 'Please enter a question so I can help.';
  }

  const lower = trimmed.toLowerCase();
  if (lower.includes('hello') || lower.includes('hi')) {
    return 'Hello! The AI service is currently unavailable, but I can still help once LM Studio or an OpenAI key is configured.';
  }

  return `I’m using a fallback response because the AI service is currently unavailable. Please start LM Studio on port 1234 or set OPENAI_API_KEY to enable full answers. Your question was: ${trimmed}`;
}
