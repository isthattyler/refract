import { describe, it, expect } from 'vitest';
import { buildSystemPrompt } from '@/lib/system-prompt-builder';
import { TargetModelId } from '@/types';

describe('buildSystemPrompt', () => {
  const allModels: TargetModelId[] = [
    'qwen',
    'claude',
    'chatgpt',
    'kimi',
    'glm',
    'gemini',
    'gemma',
    'deepseek',
    'generic',
  ];

  it('generates system prompt for each target model', () => {
    allModels.forEach((model) => {
      const prompt = buildSystemPrompt(model);
      expect(prompt).toBeDefined();
      expect(prompt.length).toBeGreaterThan(100);
      expect(prompt).toContain('You are an expert prompt engineer');
      expect(prompt).toContain('Return ONLY valid JSON');
    });
  });

  it('includes model-specific guidance for Claude', () => {
    const prompt = buildSystemPrompt('claude');
    expect(prompt).toContain('Claude (by Anthropic)');
    expect(prompt).toContain('nuanced');
    expect(prompt).toContain('open-ended');
  });

  it('includes model-specific guidance for Qwen', () => {
    const prompt = buildSystemPrompt('qwen');
    expect(prompt).toContain('Qwen (by Alibaba)');
    expect(prompt).toContain('XML-like tags');
    expect(prompt).toContain('<thinking>');
  });

  it('includes model-specific guidance for DeepSeek', () => {
    const prompt = buildSystemPrompt('deepseek');
    expect(prompt).toContain('DeepSeek (by DeepSeek AI)');
    expect(prompt).toContain('coding');
    expect(prompt).toContain('technical role assignments');
  });

  it('includes generic guidance for generic model', () => {
    const prompt = buildSystemPrompt('generic');
    expect(prompt).toContain('general-purpose LLM');
    expect(prompt).toContain('model-agnostic');
    expect(prompt).toContain('universal prompt engineering best practices');
  });

  it('includes JSON structure template', () => {
    const prompt = buildSystemPrompt('claude');
    expect(prompt).toContain('"versions": [');
    expect(prompt).toContain('"techniques":');
    expect(prompt).toContain('"title":');
    expect(prompt).toContain('"prompt":');
    expect(prompt).toContain('"explanation":');
    expect(prompt).toContain('"improvements":');
  });

  it('includes technique guide', () => {
    const prompt = buildSystemPrompt('generic');
    expect(prompt).toContain('"role": Add a specific expert persona');
    expect(prompt).toContain('"cot": Add chain-of-thought reasoning');
    expect(prompt).toContain('"format": Specify output format');
    expect(prompt).toContain('"constraint": Add explicit constraints');
  });
});
