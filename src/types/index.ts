// Target Models - the LLM the optimized prompt is designed for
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

export interface TargetModel {
  id: TargetModelId;
  label: string;
  icon: string;
  color: string;
  description: string;
}

// Optimizer Models - OpenCode Go models that generate the optimizations
export type OptimizerModelId =
  | 'qwen3.5-plus'
  | 'qwen3.6-plus'
  | 'glm-5.1'
  | 'kimi-k2.6'
  | 'mimo-v2-pro'
  | 'minimax-m2.7';

export interface OptimizerModel {
  id: OptimizerModelId;
  label: string;
  endpoint: 'openai' | 'anthropic';
  description: string;
}

// Prompt Engineering Techniques
export type TechniqueId = 'role' | 'cot' | 'format' | 'constraint';

export interface Technique {
  id: TechniqueId;
  label: string;
  color: string;
  icon: string;
}

// Optimized Prompt Version
export interface OptimizedVersion {
  id: number;
  techniques: TechniqueId[];
  title: string;
  prompt: string;
  explanation: string;
  improvements: string[];
}

// API Response Structure
export interface GenerateResponse {
  versions: OptimizedVersion[];
}

// History Entry
export interface HistoryEntry {
  id: number;
  originalPrompt: string;
  targetModel: TargetModelId;
  optimizerModel: OptimizerModelId;
  versions: OptimizedVersion[];
  timestamp: number;
}

// Settings
export interface AppSettings {
  theme: 'dark' | 'light' | 'system';
  selectedTargetModel: TargetModelId;
  selectedOptimizerModel: OptimizerModelId;
  historyLimit: number;
}

// API Options
export interface GenerateOptions {
  originalPrompt: string;
  targetModel: TargetModelId;
  optimizerModel: OptimizerModelId;
  apiKey: string;
}

// Usage State
export interface UsageState {
  requestCount: number;
  rateLimitStatus: 'healthy' | 'approaching' | 'limited';
  retryAfter?: number;
}

// Error Types
export type ApiErrorType = 
  | 'missing_key'
  | 'unauthorized'
  | 'rate_limited'
  | 'server_error'
  | 'network_error'
  | 'parse_error'
  | 'timeout'
  | 'unknown';

export interface ApiError {
  type: ApiErrorType;
  message: string;
  retryAfter?: number;
  rawResponse?: string;
}

// Theme
export type Theme = 'dark' | 'light' | 'system';
