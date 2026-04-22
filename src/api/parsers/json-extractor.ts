export function extractJsonFromMarkdown(text: string): string {
  // Try to find JSON object between braces
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return jsonMatch[0];
  }
  return text;
}

export function cleanJsonString(text: string): string {
  return text
    .replace(/```json\s*/g, '')
    .replace(/```\s*/g, '')
    .trim();
}

export function tryParseJson(text: string): { success: boolean; data?: unknown; error?: string } {
  try {
    const cleaned = cleanJsonString(text);
    const data = JSON.parse(cleaned);
    return { success: true, data };
  } catch (e) {
    return { 
      success: false, 
      error: e instanceof Error ? e.message : 'Unknown parse error',
    };
  }
}

export function isValidJsonObject(text: string): boolean {
  const result = tryParseJson(text);
  return result.success && typeof result.data === 'object' && result.data !== null && !Array.isArray(result.data);
}
