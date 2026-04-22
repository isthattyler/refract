import { TargetModel, OptimizerModel, Technique } from '@/types';

export const TARGET_MODELS: TargetModel[] = [
  { 
    id: 'qwen', 
    label: 'Qwen', 
    icon: '◈', 
    color: '#00d4aa', 
    description: 'Alibaba · Strong at reasoning & Chinese' 
  },
  { 
    id: 'claude', 
    label: 'Claude', 
    icon: '◇', 
    color: '#cc785c', 
    description: 'Anthropic · Nuanced & thoughtful' 
  },
  { 
    id: 'chatgpt', 
    label: 'ChatGPT', 
    icon: '◉', 
    color: '#74aa9c', 
    description: 'OpenAI · Versatile & instruction-following' 
  },
  { 
    id: 'kimi', 
    label: 'Kimi', 
    icon: '◫', 
    color: '#7c6fff', 
    description: 'Moonshot · Long context specialist' 
  },
  { 
    id: 'glm', 
    label: 'GLM', 
    icon: '◬', 
    color: '#f5a623', 
    description: 'Zhipu AI · Bilingual & efficient' 
  },
  { 
    id: 'gemini', 
    label: 'Gemini', 
    icon: '◑', 
    color: '#4285f4', 
    description: 'Google · Multimodal & grounded' 
  },
  { 
    id: 'gemma', 
    label: 'Gemma', 
    icon: '◐', 
    color: '#34a853', 
    description: 'Google · Lightweight open model' 
  },
  { 
    id: 'deepseek', 
    label: 'DeepSeek', 
    icon: '◎', 
    color: '#e8445a', 
    description: 'DeepSeek · Strong coder & reasoner' 
  },
  { 
    id: 'generic', 
    label: 'Generic', 
    icon: '◯', 
    color: '#a0a0c0', 
    description: 'Any model · Universal best practices' 
  },
];

export const OPTIMIZER_MODELS: OptimizerModel[] = [
  { 
    id: 'qwen3.5-plus', 
    label: 'Qwen 3.5 Plus', 
    endpoint: 'openai', 
    description: 'Fast, efficient · Best value' 
  },
  { 
    id: 'qwen3.6-plus', 
    label: 'Qwen 3.6 Plus', 
    endpoint: 'openai', 
    description: 'Latest Qwen · Enhanced reasoning' 
  },
  { 
    id: 'glm-5.1', 
    label: 'GLM 5.1', 
    endpoint: 'openai', 
    description: 'Strong reasoning · High quality' 
  },
  { 
    id: 'kimi-k2.6', 
    label: 'Kimi K2.6', 
    endpoint: 'openai', 
    description: 'Long context · Detailed outputs' 
  },
  { 
    id: 'mimo-v2-pro', 
    label: 'MiMo V2 Pro', 
    endpoint: 'openai', 
    description: 'Multimodal · Grounded responses' 
  },
  { 
    id: 'minimax-m2.7', 
    label: 'MiniMax M2.7', 
    endpoint: 'anthropic', 
    description: 'Coder specialist · Technical tasks' 
  },
];

export const TECHNIQUES: Technique[] = [
  { id: 'role', label: 'Role Assignment', color: '#cc785c', icon: '🎭' },
  { id: 'cot', label: 'Chain-of-Thought', color: '#74aa9c', icon: '🔗' },
  { id: 'format', label: 'Output Formatting', color: '#7c6fff', icon: '📐' },
  { id: 'constraint', label: 'Constraint Setting', color: '#f5a623', icon: '🎯' },
];

export const TECHNIQUE_ASSIGNMENTS: string[][] = [
  ['role', 'cot'],
  ['format', 'constraint'],
  ['cot', 'format', 'role'],
];

export const DEFAULT_HISTORY_LIMIT = 20;

export const MAX_PROMPT_LENGTH = 4000;

export const STREAM_TIMEOUT = 30000;

export const API_BASE_URL = 'https://opencode.ai/zen/go/v1';
