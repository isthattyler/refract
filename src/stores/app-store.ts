import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TargetModelId, OptimizerModelId, OptimizedVersion, UsageState, Theme } from '@/types';
import { DEFAULT_HISTORY_LIMIT } from '@/lib/constants';

// Default to dark theme
const DEFAULT_THEME: Theme = 'dark';

interface AppState {
  // Selection state
  selectedTargetModel: TargetModelId;
  selectedOptimizerModel: OptimizerModelId;
  
  // Results state
  originalPrompt: string | null;
  results: OptimizedVersion[] | null;
  isGenerating: boolean;
  
  // Usage state
  usage: UsageState;
  
  // UI state
  activeTab: 'compare' | 'stacked';
  copiedIndex: number | null;
  showHistory: boolean;
  
  // Settings
  theme: Theme;
  historyLimit: number;
  
  // Ephemeral API key (never persisted)
  apiKey: string | null;
  
  // Actions
  setSelectedTargetModel: (model: TargetModelId) => void;
  setSelectedOptimizerModel: (model: OptimizerModelId) => void;
  setResults: (prompt: string, versions: OptimizedVersion[]) => void;
  setIsGenerating: (loading: boolean) => void;
  incrementUsage: () => void;
  setRateLimitStatus: (status: UsageState['rateLimitStatus'], retryAfter?: number) => void;
  resetUsage: () => void;
  setActiveTab: (tab: 'compare' | 'stacked') => void;
  setCopiedIndex: (index: number | null) => void;
  setShowHistory: (show: boolean) => void;
  setTheme: (theme: Theme) => void;
  setHistoryLimit: (limit: number) => void;
  setApiKey: (key: string | null) => void;
  clearResults: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Initial state
      selectedTargetModel: 'claude',
      selectedOptimizerModel: 'qwen3.5-plus',
      originalPrompt: null,
      results: null,
      isGenerating: false,
      usage: {
        requestCount: 0,
        rateLimitStatus: 'healthy',
      },
      activeTab: 'compare',
      copiedIndex: null,
      showHistory: false,
      theme: DEFAULT_THEME,
      historyLimit: DEFAULT_HISTORY_LIMIT,
      apiKey: null,
      
      // Actions
      setSelectedTargetModel: (model) => set({ selectedTargetModel: model }),
      setSelectedOptimizerModel: (model) => set({ selectedOptimizerModel: model }),
      setResults: (prompt, versions) => set({ 
        originalPrompt: prompt, 
        results: versions,
        isGenerating: false,
      }),
      setIsGenerating: (loading) => set({ isGenerating: loading }),
      incrementUsage: () => set((state) => ({ 
        usage: { 
          ...state.usage, 
          requestCount: state.usage.requestCount + 1 
        } 
      })),
      setRateLimitStatus: (status, retryAfter) => set((state) => ({
        usage: {
          ...state.usage,
          rateLimitStatus: status,
          retryAfter,
        }
      })),
      resetUsage: () => set({ usage: { requestCount: 0, rateLimitStatus: 'healthy' } }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setCopiedIndex: (index) => set({ copiedIndex: index }),
      setShowHistory: (show) => set({ showHistory: show }),
      setTheme: (theme) => set({ theme }),
      setHistoryLimit: (limit) => set({ historyLimit: limit }),
      setApiKey: (key) => set({ apiKey: key }),
      clearResults: () => set({ originalPrompt: null, results: null }),
    }),
    {
      name: 'refract-settings',
      partialize: (state) => ({
        selectedTargetModel: state.selectedTargetModel,
        selectedOptimizerModel: state.selectedOptimizerModel,
        theme: state.theme,
        historyLimit: state.historyLimit,
        // apiKey is intentionally excluded - never persisted
      }),
    },
  )
);
