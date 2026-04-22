import { useCallback, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { GenerateResponse, ApiError } from '@/types';
import { useAppStore } from '@/stores/app-store';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

function classifyError(error: unknown): ApiError {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('cancelled') || message.includes('abort')) {
      return { type: 'unknown', message: 'Request cancelled' };
    }
    
    if (message.includes('401') || message.includes('unauthorized') || message.includes('api key')) {
      return { type: 'unauthorized', message: 'Invalid API key. Please check server configuration.' };
    }
    
    if (message.includes('OPENCODE_GO_API_KEY not configured')) {
      return { type: 'missing_key', message: 'API key not configured on server. Please set OPENCODE_GO_API_KEY in .env file.' };
    }
    
    if (message.includes('429')) {
      return { 
        type: 'rate_limited', 
        message: 'Rate limit exceeded. Please wait before trying again.',
      };
    }
    
    if (message.includes('5') && message.includes('error')) {
      return { type: 'server_error', message: 'Server error. Please try again later.' };
    }
    
    if (message.includes('network') || message.includes('fetch') || message.includes('failed')) {
      return { type: 'network_error', message: 'Network error. Please check your connection.' };
    }
    
    if (message.includes('parse') || message.includes('json')) {
      return { 
        type: 'parse_error', 
        message: 'Failed to parse response from API.',
        rawResponse: error.message,
      };
    }
    
    if (message.includes('timeout')) {
      return { 
        type: 'timeout', 
        message: 'Request timed out. Please try again.',
      };
    }
  }
  
  return { 
    type: 'unknown', 
    message: 'An unexpected error occurred. Please try again.',
  };
}

export function usePromptGeneration() {
  const abortControllerRef = useRef<AbortController | null>(null);
  const setResults = useAppStore((state) => state.setResults);
  const setIsGenerating = useAppStore((state) => state.setIsGenerating);
  const incrementUsage = useAppStore((state) => state.incrementUsage);
  const setRateLimitStatus = useAppStore((state) => state.setRateLimitStatus);
  const apiKey = useAppStore((state) => state.apiKey);

  const cancelGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const mutation = useMutation({
    mutationFn: async (options: { originalPrompt: string; targetModel: string; optimizerModel: string }): Promise<GenerateResponse> => {
      cancelGeneration();
      abortControllerRef.current = new AbortController();

      const response = await fetch(`${API_BASE_URL}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...options,
          apiKey: apiKey || undefined,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        throw new Error(`API error ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      return data;
    },
    onSuccess: (data, variables) => {
      setResults(variables.originalPrompt, data.versions);
      incrementUsage();
      setRateLimitStatus('healthy');
      abortControllerRef.current = null;
    },
    onError: (error) => {
      const apiError = classifyError(error);
      setIsGenerating(false);
      
      if (apiError.type === 'rate_limited') {
        setRateLimitStatus('limited', apiError.retryAfter);
      } else if (apiError.type === 'server_error') {
        setRateLimitStatus('approaching');
      }
      
      abortControllerRef.current = null;
      throw apiError;
    },
    onSettled: () => {
      setIsGenerating(false);
    },
  });

  const generate = useCallback((options: { originalPrompt: string; targetModel: string; optimizerModel: string }) => {
    setIsGenerating(true);
    mutation.mutate(options);
  }, [mutation, setIsGenerating]);

  return {
    generate,
    cancel: cancelGeneration,
    isGenerating: mutation.isPending,
    error: mutation.error as unknown as ApiError | null,
    resetError: () => mutation.reset(),
  };
}
