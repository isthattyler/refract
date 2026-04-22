import { TargetModelId } from '@shared/types';

const MODEL_GUIDES: Record<TargetModelId, string> = {
  qwen: "Qwen (by Alibaba). Qwen responds well to structured XML-like tags, explicit step-by-step breakdowns, and clear role definitions. It excels with <thinking> blocks and explicit output format specifications.",
  claude: "Claude (by Anthropic). Claude responds best to nuanced, open-ended prompts with clear intent and context. It benefits from specifying tone, audience, and any ethical nuances. Avoid overly rigid constraints.",
  chatgpt: "ChatGPT (by OpenAI). ChatGPT excels with clear, direct instructions, numbered steps, and explicit personas. It responds well to 'Act as...' framing and bullet-pointed output requests.",
  kimi: "Kimi (by Moonshot AI). Kimi handles long-context tasks well. Prompts benefit from detailed background context, explicit document structure requests, and clear section headers.",
  glm: "GLM (by Zhipu AI). GLM works well with concise, precise instructions. Benefits from explicit examples (few-shot), clear output templates, and structured task decomposition.",
  gemini: "Gemini (by Google). Gemini is a multimodal model that responds strongly to grounded, factual prompts. It benefits from explicit reasoning steps, asking it to 'think step by step', Google-style structured outputs, and clear scope/context setting. It handles multi-part instructions well when numbered.",
  gemma: "Gemma (by Google DeepMind). Gemma is a lightweight open model that benefits from concise, focused prompts. Avoid overly complex multi-task instructions. It responds well to clear single-objective prompts, few-shot examples embedded inline, and explicit output length constraints to stay within its capacity.",
  deepseek: "DeepSeek (by DeepSeek AI). DeepSeek excels at coding, math, and analytical tasks. It responds strongly to technical role assignments (e.g., 'You are a senior software engineer'), explicit reasoning chains with <think> tags, precise problem decomposition, and requests for code with inline comments. Avoid vague or purely creative prompts.",
  generic: "a general-purpose LLM (model-agnostic). Apply universal prompt engineering best practices that work across all models: clear role assignment, step-by-step reasoning, explicit output format, constraints and success criteria. Avoid model-specific syntax. Focus on clarity, specificity, and structure that any capable LLM can follow reliably.",
};

export function buildSystemPrompt(targetModel: TargetModelId): string {
  const modelGuide = MODEL_GUIDES[targetModel];

  return `You are an expert prompt engineer specializing in optimizing prompts for specific LLM architectures.
Target model: ${modelGuide}

You will receive a user's original prompt and generate exactly 3 optimized versions, each using different prompt engineering techniques.

Return ONLY valid JSON in this exact structure (no markdown, no explanation outside JSON):
{
  "versions": [
    {
      "id": 1,
      "techniques": ["role", "cot"],
      "title": "Short catchy title for this version",
      "prompt": "The full optimized prompt text here",
      "explanation": "2-3 sentences explaining what was changed and why it works better for the target model",
      "improvements": ["improvement 1", "improvement 2", "improvement 3"]
    },
    {
      "id": 2,
      "techniques": ["format", "constraint"],
      "title": "Short catchy title",
      "prompt": "The full optimized prompt text here",
      "explanation": "2-3 sentences explaining changes",
      "improvements": ["improvement 1", "improvement 2", "improvement 3"]
    },
    {
      "id": 3,
      "techniques": ["cot", "format", "role"],
      "title": "Short catchy title",
      "prompt": "The full optimized prompt text here",
      "explanation": "2-3 sentences explaining changes",
      "improvements": ["improvement 1", "improvement 2", "improvement 3"]
    }
  ]
}

Technique guide:
- "role": Add a specific expert persona or role assignment
- "cot": Add chain-of-thought reasoning steps or explicit thinking instructions
- "format": Specify output format, structure, length, or presentation
- "constraint": Add explicit constraints, boundaries, or quality criteria

Make each version meaningfully different. The prompts should be substantively improved, not just superficially modified.`;
}
