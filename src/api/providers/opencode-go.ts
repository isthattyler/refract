import axios from 'axios';
import { IPromptProvider } from './interface';
import { GenerateOptions, GenerateResponse, OptimizerModelId } from '@/types';
import { buildSystemPrompt } from '@/lib/system-prompt-builder';
import { SSEParser } from '../parsers/sse-parser';
import { extractJsonFromMarkdown, cleanJsonString, tryParseJson } from '../parsers/json-extractor';
import { API_BASE_URL, STREAM_TIMEOUT } from '@/lib/constants';

export class OpenCodeGoProvider implements IPromptProvider {
  readonly name = 'OpenCode Go';

  private getEndpoint(modelId: OptimizerModelId): string {
    // MiniMax models use Anthropic-style /v1/messages endpoint
    if (modelId.startsWith('minimax-')) {
      return `${API_BASE_URL}/messages`;
    }
    // All other models use OpenAI-style /v1/chat/completions
    return `${API_BASE_URL}/chat/completions`;
  }

  private isAnthropicStyle(modelId: OptimizerModelId): boolean {
    return modelId.startsWith('minimax-');
  }

  supportsStreaming(modelId: string): boolean {
    // MiniMax with Anthropic-style endpoint has limited streaming support
    // Fall back to full response for reliability
    return !modelId.startsWith('minimax-');
  }

  async generate(options: GenerateOptions): Promise<GenerateResponse> {
    const endpoint = this.getEndpoint(options.optimizerModel);
    const isAnthropic = this.isAnthropicStyle(options.optimizerModel);

    const systemPrompt = buildSystemPrompt(options.targetModel);

    if (isAnthropic) {
      // Anthropic-style /v1/messages
      const response = await axios.post(
        endpoint,
        {
          model: options.optimizerModel,
          max_tokens: 2000,
          system: systemPrompt,
          messages: [
            { role: 'user', content: `Original prompt to optimize:\n\n${options.originalPrompt}` }
          ],
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${options.apiKey}`,
          },
          timeout: STREAM_TIMEOUT,
        }
      );

      const content = response.data.content?.[0]?.text || '';
      const cleaned = cleanJsonString(extractJsonFromMarkdown(content));
      return JSON.parse(cleaned);
    } else {
      // OpenAI-style /v1/chat/completions
      const response = await axios.post(
        endpoint,
        {
          model: options.optimizerModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Original prompt to optimize:\n\n${options.originalPrompt}` }
          ],
          max_tokens: 2000,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${options.apiKey}`,
          },
          timeout: STREAM_TIMEOUT,
        }
      );

      const content = response.data.choices?.[0]?.message?.content || '';
      const cleaned = cleanJsonString(extractJsonFromMarkdown(content));
      return JSON.parse(cleaned);
    }
  }

  async stream(
    options: GenerateOptions,
    onChunk: (chunk: string) => void,
    signal?: AbortSignal
  ): Promise<GenerateResponse> {
    const endpoint = this.getEndpoint(options.optimizerModel);
    const isAnthropic = this.isAnthropicStyle(options.optimizerModel);
    const systemPrompt = buildSystemPrompt(options.targetModel);

    return new Promise((resolve, reject) => {
      let accumulatedText = '';
      const parser = new SSEParser();
      let timeoutId: NodeJS.Timeout;

      const resetTimeout = () => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          reject(new Error('Stream timeout: no data received for 30 seconds'));
        }, STREAM_TIMEOUT);
      };

      resetTimeout();

      const body = isAnthropic
        ? {
            model: options.optimizerModel,
            max_tokens: 2000,
            system: systemPrompt,
            messages: [
              { role: 'user', content: `Original prompt to optimize:\n\n${options.originalPrompt}` }
            ],
            stream: true,
          }
        : {
            model: options.optimizerModel,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: `Original prompt to optimize:\n\n${options.originalPrompt}` }
            ],
            max_tokens: 2000,
            stream: true,
          };

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${options.apiKey}`,
        },
        body: JSON.stringify(body),
        signal,
      })
        .then(async (response) => {
          if (!response.ok) {
            const errorText = await response.text().catch(() => 'Unknown error');
            reject(new Error(`API error ${response.status}: ${errorText}`));
            return;
          }

          if (!response.body) {
            reject(new Error('Response body is null'));
            return;
          }

          const reader = response.body.getReader();
          const decoder = new TextDecoder();

          while (true) {
            const { done, value } = await reader.read();
            
            if (done) break;

            resetTimeout();
            
            const chunk = decoder.decode(value, { stream: true });
            onChunk(chunk);

            const messages = parser.parse(chunk);
            for (const msg of messages) {
              if (msg.data && msg.data !== '[DONE]') {
                try {
                  // For OpenAI-style, data is JSON with a "choices" field
                  const parsed = JSON.parse(msg.data);
                  const delta = parsed.choices?.[0]?.delta?.content || '';
                  accumulatedText += delta;
                } catch {
                  // Not valid JSON yet, accumulate raw text
                  accumulatedText += msg.data;
                }
              }
            }
          }

          if (timeoutId) clearTimeout(timeoutId);

          // Parse the accumulated text
          const cleaned = cleanJsonString(extractJsonFromMarkdown(accumulatedText));
          const result = tryParseJson(cleaned);
          
          if (result.success && typeof result.data === 'object') {
            resolve(result.data as GenerateResponse);
          } else {
            reject(new Error(`Failed to parse response: ${result.error || 'Invalid JSON'}`));
          }
        })
        .catch((error) => {
          if (timeoutId) clearTimeout(timeoutId);
          if (error.name === 'AbortError') {
            reject(new Error('Request cancelled'));
          } else {
            reject(error);
          }
        });
    });
  }
}
