import { GenerateOptions, GenerateResponse } from '@/types';

export interface IPromptProvider {
  readonly name: string;
  
  generate(options: GenerateOptions): Promise<GenerateResponse>;
  
  supportsStreaming(modelId: string): boolean;
  
  stream?(
    options: GenerateOptions, 
    onChunk: (chunk: string) => void,
    signal?: AbortSignal
  ): Promise<GenerateResponse>;
}
