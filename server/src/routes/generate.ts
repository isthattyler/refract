import { Router, Request, Response } from 'express';
import { generateText } from 'ai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { createAnthropic } from '@ai-sdk/anthropic';
import { GenerateRequest, GenerateResponse } from '@shared/types';
import { buildSystemPrompt } from '../lib/system-prompt-builder';

const router = Router();

const openaiProvider = createOpenAICompatible({
  name: 'opencode-go',
  apiKey: process.env.OPENCODE_GO_API_KEY || '',
  baseURL: 'https://opencode.ai/zen/go/v1',
});

const anthropicProvider = createAnthropic({
  apiKey: process.env.OPENCODE_GO_API_KEY || '',
  baseURL: 'https://opencode.ai/zen/go/v1',
});

router.post('/generate', async (req: Request<{}, {}, GenerateRequest>, res: Response) => {
  try {
    const { originalPrompt, targetModel, optimizerModel } = req.body;

    if (!originalPrompt || !targetModel || !optimizerModel) {
      res.status(400).json({ error: 'Missing required fields: originalPrompt, targetModel, optimizerModel' });
      return;
    }

    if (!process.env.OPENCODE_GO_API_KEY) {
      res.status(500).json({ error: 'OPENCODE_GO_API_KEY not configured' });
      return;
    }

    // Select provider based on model
    const isAnthropic = optimizerModel.startsWith('minimax-');
    const provider = isAnthropic ? anthropicProvider : openaiProvider;

    const systemPrompt = buildSystemPrompt(targetModel);

    const { text } = await generateText({
      model: provider(optimizerModel),
      system: systemPrompt,
      messages: [
        { role: 'user', content: `Original prompt to optimize:\n\n${originalPrompt}` }
      ],
      maxOutputTokens: 2000,
    });

    // Clean and parse JSON response
    const cleaned = text.replace(/```json\s*|```\s*/g, '').trim();
    const result = JSON.parse(cleaned) as GenerateResponse;

    res.json(result);
  } catch (error) {
    console.error('Generate error:', error);
    
    if (error instanceof SyntaxError) {
      res.status(500).json({ error: 'Failed to parse AI response as JSON', rawResponse: (error as Error).message });
      return;
    }

    res.status(500).json({ error: 'Failed to generate optimized prompts', details: (error as Error).message });
  }
});

export default router;
