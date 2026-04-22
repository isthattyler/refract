// Shared types between client and server

export type TargetModelId = 
  | 'qwen' 
  | 'claude' 
  | 'chatgpt' 
  | 'kimi' 
  | 'glm' 
  | 'gemini' 
  | 'gemma' 
  | 'deepseek' 
  | 'generic';

export type OptimizerModelId =
  | 'qwen3.5-plus'
  | 'qwen3.6-plus'
  | 'glm-5.1'
  | 'kimi-k2.6'
  | 'mimo-v2-pro'
  | 'minimax-m2.7';

export type TechniqueId = 'role' | 'cot' | 'format' | 'constraint';

export interface OptimizedVersion {
  id: number;
  techniques: TechniqueId[];
  title: string;
  prompt: string;
  explanation: string;
  improvements: string[];
}

export interface GenerateRequest {
  originalPrompt: string;
  targetModel: TargetModelId;
  optimizerModel: OptimizerModelId;
}

export interface GenerateResponse {
  versions: OptimizedVersion[];
}
