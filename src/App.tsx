import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/stores/app-store';
import { usePromptGeneration } from '@/hooks/usePromptGeneration';
import { useHistory } from '@/hooks/useHistory';
import { useClipboard } from '@/hooks/useClipboard';
import { Background, Header } from '@/components/layout';
import { TargetModelSelector, OptimizerModelSelector } from '@/components/model-selector';
import { PromptTextarea, TechniqueLegend } from '@/components/prompt-input';
import { ResultsGrid, OriginalPromptRef, ViewToggle } from '@/components/results';
import { HistoryPanel } from '@/components/history';
import { ErrorBanner, ApiKeyModal } from '@/components/error';
import { Sparkles } from 'lucide-react';
import { TARGET_MODELS, OPTIMIZER_MODELS, MAX_PROMPT_LENGTH } from '@/lib/constants';
import { HistoryEntry } from '@/types';
import { exportHistory } from '@/lib/db';

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [hasServerKey, setHasServerKey] = useState(false);
  
  const {
    selectedTargetModel,
    selectedOptimizerModel,
    results,
    originalPrompt,
    isGenerating,
    activeTab,
    copiedIndex,
    showHistory,
    apiKey,
    setActiveTab,
    setShowHistory,
  } = useAppStore();
  
  const { generate, cancel, error, resetError } = usePromptGeneration();
  const { history, loading: historyLoading, deleteHistoryItem, clearAllHistory } = useHistory();
  const { copy } = useClipboard();

  const targetModel = TARGET_MODELS.find((m) => m.id === selectedTargetModel);
  const optimizerModel = OPTIMIZER_MODELS.find((m) => m.id === selectedOptimizerModel);



  // Check if server has API key configured
  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/health`)
      .then((res) => res.json())
      .then((data) => {
        if (data.hasServerKey) {
          setHasServerKey(true);
        }
      })
      .catch(() => {
        setHasServerKey(false);
      });
  }, []);

  // Show API key modal on mount if no key is available
  useEffect(() => {
    if (!apiKey && !hasServerKey) {
      setShowApiKeyModal(true);
    }
  }, [apiKey, hasServerKey]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape to cancel generation or close modal
      if (e.key === 'Escape') {
        if (isGenerating) {
          cancel();
        }
        if (showApiKeyModal) {
          setShowApiKeyModal(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGenerating, cancel, showApiKeyModal]);

  const handleGenerate = useCallback(() => {
    if (!prompt.trim() || prompt.length > MAX_PROMPT_LENGTH) return;
    
    // Check if we have an API key (either from user or server)
    if (!apiKey && !hasServerKey) {
      setShowApiKeyModal(true);
      return;
    }
    
    resetError();
    generate({
      originalPrompt: prompt.trim(),
      targetModel: selectedTargetModel,
      optimizerModel: selectedOptimizerModel,
    });
  }, [prompt, selectedTargetModel, selectedOptimizerModel, generate, resetError, apiKey, hasServerKey]);

  const handleCopy = useCallback((text: string, index?: number) => {
    copy(text, index);
  }, [copy]);

  const handleRestore = useCallback((item: HistoryEntry) => {
    setPrompt(item.originalPrompt);
    useAppStore.getState().setSelectedTargetModel(item.targetModel);
    useAppStore.getState().setSelectedOptimizerModel(item.optimizerModel);
    useAppStore.getState().setResults(item.originalPrompt, item.versions);
    setShowHistory(false);
  }, [setShowHistory]);

  const handleExport = useCallback(async () => {
    try {
      const data = await exportHistory();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `refract-history-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export history:', error);
    }
  }, []);

  const canGenerate = prompt.trim() && prompt.length <= MAX_PROMPT_LENGTH && !isGenerating;

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary font-sans relative">
      <Background />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 pb-20">
        <Header 
          onToggleHistory={() => setShowHistory(!showHistory)} 
          historyCount={history.length}
          onToggleApiKey={() => setShowApiKeyModal(true)}
          hasApiKey={!!apiKey || hasServerKey}
        />

        {/* History Panel */}
        {showHistory && (
          <HistoryPanel
            history={history}
            loading={historyLoading}
            onRestore={handleRestore}
            onDelete={deleteHistoryItem}
            onClearAll={clearAllHistory}
            onExport={handleExport}
          />
        )}



        {/* Input Section */}
        <div className="bg-bg-card border border-border-subtle rounded-2xl p-7 mb-7">
          <TargetModelSelector />
          <OptimizerModelSelector />
          
          <PromptTextarea
            value={prompt}
            onChange={setPrompt}
            targetModel={selectedTargetModel}
            disabled={isGenerating}
            onSubmit={handleGenerate}
          />
          
          <TechniqueLegend />

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="generate-btn w-full py-3.5 px-4 rounded-lg font-bold text-sm transition-all duration-250 flex items-center justify-center gap-2.5 font-sans tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: isGenerating
                ? 'var(--bg-secondary)'
                : `linear-gradient(135deg, ${targetModel?.color}cc, ${targetModel?.color}88)`,
              border: `1px solid ${targetModel?.color}44`,
              color: isGenerating ? 'var(--text-muted)' : '#fff',
            }}
          >
            {isGenerating ? (
              <>
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full inline-block animate-pulse-dot"
                      style={{ backgroundColor: '#cc785c', animationDelay: `${i * 0.2}s` }}
                    />
                  ))}
                </div>
                Generating 3 optimized versions for {targetModel?.label}...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Optimized Prompts for {targetModel?.label}
              </>
            )}
          </button>

          {/* API Key Modal */}
          {showApiKeyModal && (
            <ApiKeyModal 
              onClose={() => setShowApiKeyModal(false)} 
              hasServerKey={hasServerKey}
            />
          )}
          
          {error && (
            <ErrorBanner error={error} onDismiss={resetError} />
          )}
        </div>

        {/* Results Section */}
        {results && originalPrompt && targetModel && optimizerModel && (
          <div className="animate-fade-up">
            <ViewToggle activeTab={activeTab} onChange={setActiveTab} />
            
            <OriginalPromptRef
              originalPrompt={originalPrompt}
              targetModel={targetModel}
            />

            <ResultsGrid
              versions={results}
              copiedIndex={copiedIndex}
              onCopy={handleCopy}
              viewMode={activeTab}
            />

            {/* Tip Footer */}
            <div className="mt-6 px-5 py-4 bg-bg-card border border-border-subtle rounded-lg flex items-start gap-3">
              <span className="text-lg">💡</span>
              <p className="text-xs text-text-muted font-mono leading-relaxed">
                Tip: Copy any version and test it directly in {targetModel.label}. Combine techniques from multiple versions for best results.
                The chain-of-thought + role assignment combination typically yields the most reliable outputs.
              </p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!results && !isGenerating && (
          <div className="text-center py-16 text-text-muted/50">
            <div className="text-5xl mb-4 filter grayscale">⟡</div>
            <p className="text-sm font-mono">
              Enter a prompt above to generate 3 optimized versions
            </p>
            <p className="text-xs mt-2 text-text-muted/70">
              Each version uses different prompt engineering techniques
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
