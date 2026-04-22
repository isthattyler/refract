import { useCallback, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { GenerateOptions, GenerateResponse, ApiError } from '@/types';
import { OpenCodeGoProvider } from '@/api/providers/opencode-go';
import { useAppStore } from '@/stores/app-store';
import { STREAM_TIMEOUT } from '@/lib/constants';

const provider = new OpenCodeGoProvider();

function classifyError(error: unknown): ApiError {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('cancelled') || message.includes('abort')) {
      return { type: 'unknown', message: 'Request cancelled' };
    }
    
    if (message.includes('401') || message.includes('unauthorized') || message.includes('api key')) {
      return { type: 'unauthorized', message: 'Invalid API key. Please check your configuration.' };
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
    
    if (message.includes('network') || message.includes('fetch')) {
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
  const selectedOptimizerModel = useAppStore((state) => state.selectedOptimizerModel);

  const cancelGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const mutation = useMutation({
    mutationFn: async (options: GenerateOptions): Promise<GenerateResponse> => {
      // Cancel any existing request
      cancelGeneration();
      
      // Create new abort controller
      abortControllerRef.current = new AbortController();
      
      const supportsStreaming = provider.supportsStreaming(options.optimizerModel);
      
      if (supportsStreaming) {
        let accumulatedChunks = '';
        
        const result = await provider.stream(
          options,
          (chunk) => {
            accumulatedChunks += chunk;
          },
          abortControllerRef.current.signal
        );
        
        return result;
      } else {
        // Fall back to non-streaming for models that don't support it well
        return await provider.generate(options);
      }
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

  const generate = useCallback((options: Omit<GenerateOptions, 'apiKey'>) => {
    const apiKey = import.meta.env.VITE_OPENCODE_GO_API_KEY;
    
    if (!apiKey) {
      mutation.mutateAsync({
        ...options,
        apiKey: '',
      }).catch(() => {});
      return;
    }
    
    setIsGenerating(true);
    mutation.mutate({ ...options, apiKey });
  }, [mutation, setIsGenerating]);

  return {
    generate,
    cancel: cancelGeneration,
    isGenerating: mutation.isPending,
    error: mutation.error as unknown as ApiError | null,
    resetError: () => mutation.reset(),
  };
}
