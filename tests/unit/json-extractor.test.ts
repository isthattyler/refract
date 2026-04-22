import { describe, it, expect } from 'vitest';
import { extractJsonFromMarkdown, cleanJsonString, tryParseJson, isValidJsonObject } from '@/api/parsers/json-extractor';

describe('extractJsonFromMarkdown', () => {
  it('extracts JSON object from markdown code block', () => {
    const input = '```json\n{"test": true}\n```';
    const result = extractJsonFromMarkdown(input);
    expect(result).toBe('{"test": true}');
  });

  it('returns original text if no JSON found', () => {
    const input = 'Just plain text';
    const result = extractJsonFromMarkdown(input);
    expect(result).toBe('Just plain text');
  });

  it('handles nested JSON objects', () => {
    const input = '```json\n{"outer": {"inner": "value"}}\n```';
    const result = extractJsonFromMarkdown(input);
    expect(result).toBe('{"outer": {"inner": "value"}}');
  });
});

describe('cleanJsonString', () => {
  it('removes markdown code fence with json label', () => {
    const input = '```json\n{"test": true}\n```';
    const result = cleanJsonString(input);
    expect(result).toBe('{"test": true}');
  });

  it('removes markdown code fence without label', () => {
    const input = '```\n{"test": true}\n```';
    const result = cleanJsonString(input);
    expect(result).toBe('{"test": true}');
  });

  it('trims whitespace', () => {
    const input = '  {"test": true}  ';
    const result = cleanJsonString(input);
    expect(result).toBe('{"test": true}');
  });
});

describe('tryParseJson', () => {
  it('successfully parses valid JSON', () => {
    const input = '{"test": true, "value": 123}';
    const result = tryParseJson(input);
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ test: true, value: 123 });
  });

  it('returns error for invalid JSON', () => {
    const input = '{test: true}'; // Missing quotes
    const result = tryParseJson(input);
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('handles markdown-wrapped JSON', () => {
    const input = '```json\n{"test": true}\n```';
    const result = tryParseJson(input);
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ test: true });
  });
});

describe('isValidJsonObject', () => {
  it('returns true for valid JSON object', () => {
    expect(isValidJsonObject('{"test": true}')).toBe(true);
  });

  it('returns false for JSON array', () => {
    expect(isValidJsonObject('[1, 2, 3]')).toBe(false);
  });

  it('returns false for invalid JSON', () => {
    expect(isValidJsonObject('not json')).toBe(false);
  });
});
