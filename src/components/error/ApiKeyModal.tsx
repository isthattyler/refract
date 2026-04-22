import { Key, Eye, EyeOff, Trash2, X } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { useState } from 'react';

interface ApiKeyModalProps {
  onClose: () => void;
  hasServerKey: boolean;
}

export function ApiKeyModal({ onClose, hasServerKey }: ApiKeyModalProps) {
  const apiKey = useAppStore((state) => state.apiKey);
  const setApiKey = useAppStore((state) => state.setApiKey);
  const [input, setInput] = useState('');
  const [showKey, setShowKey] = useState(false);

  const handleSave = () => {
    if (input.trim()) {
      setApiKey(input.trim());
      onClose();
    }
  };

  const handleClear = () => {
    setApiKey(null);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-up">
      <div className="bg-bg-card border border-border-strong rounded-xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: hasServerKey ? '#22c55e22' : '#f59e0b22',
                color: hasServerKey ? '#22c55e' : '#f59e0b',
              }}
            >
              <Key className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-text-primary">
              {hasServerKey ? 'API Key Configured' : 'API Key Required'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-bg-secondary transition-all"
          >
            <X className="w-4 h-4 text-text-muted" />
          </button>
        </div>

        <div className="space-y-4">
          {hasServerKey ? (
            // Server has API key - show info message
            <>
              <p className="text-sm text-text-secondary leading-relaxed">
                This instance of Refract is configured with a server-side API key.
                You don't need to provide your own key.
              </p>
              
              <div className="bg-bg-secondary rounded-lg p-4 border border-border-subtle">
                <div className="flex items-center gap-2 text-sm text-text-primary">
                  <Key className="w-4 h-4 text-green-500" />
                  <span className="font-mono">●●●●●●●●●●●●●●●●</span>
                  <span className="text-xs text-text-muted">(server-managed)</span>
                </div>
              </div>

              <p className="text-xs text-text-muted leading-relaxed">
                The server administrator has configured the API key. All requests will use this key automatically.
              </p>
            </>
          ) : apiKey ? (
            // User provided API key - show masked key with clear option
            <>
              <p className="text-sm text-text-secondary leading-relaxed">
                Your API key is stored in memory for this session only. It will be cleared when you close the browser tab.
              </p>
              
              <div className="bg-bg-secondary rounded-lg p-4 border border-border-subtle">
                <div className="flex items-center gap-2">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    readOnly
                    className="flex-1 bg-transparent text-sm font-mono text-text-primary focus:outline-none"
                  />
                  <button
                    onClick={() => setShowKey(!showKey)}
                    className="p-1.5 rounded hover:bg-bg-card transition-all"
                    title={showKey ? 'Hide' : 'Show'}
                  >
                    {showKey ? (
                      <EyeOff className="w-4 h-4 text-text-muted" />
                    ) : (
                      <Eye className="w-4 h-4 text-text-muted" />
                    )}
                  </button>
                  <button
                    onClick={handleClear}
                    className="p-1.5 rounded hover:bg-red-500/10 transition-all"
                    title="Clear API key"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary)]/80 text-white text-sm font-medium hover:brightness-110 transition-all"
                  style={{ '--color-primary': '#22c55e' } as React.CSSProperties}
                >
                  Done
                </button>
              </div>
            </>
          ) : (
            // No API key - show input field
            <>
              <p className="text-sm text-text-secondary leading-relaxed">
                Refract requires an OpenCode Go API key to generate optimized prompts.
                Your key is stored in memory only and never persisted.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-text-muted font-mono uppercase tracking-wider mb-2">
                    OpenCode Go API Key
                  </label>
                  <div className="relative">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Enter your API key"
                      className="w-full bg-bg-secondary border border-border-subtle rounded-lg px-4 py-3 pr-20 text-sm font-mono text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition-all"
                      autoFocus
                    />
                    <button
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-bg-card transition-all"
                      title={showKey ? 'Hide' : 'Show'}
                    >
                      {showKey ? (
                        <EyeOff className="w-4 h-4 text-text-muted" />
                      ) : (
                        <Eye className="w-4 h-4 text-text-muted" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="bg-bg-secondary rounded-lg p-3 border border-border-subtle">
                  <h3 className="text-xs font-semibold text-text-primary mb-2">Setup Instructions:</h3>
                  <ol className="text-xs text-text-secondary space-y-1.5 list-decimal list-inside">
                    <li>Visit <a href="https://opencode.ai/auth" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline" style={{ '--color-primary': '#7c6fff' } as React.CSSProperties}>opencode.ai/auth</a></li>
                    <li>Sign in and subscribe to OpenCode Go</li>
                    <li>Copy your API key from the console</li>
                    <li>Paste it above</li>
                  </ol>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleSave}
                  disabled={!input.trim()}
                  className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary)]/80 text-white text-sm font-medium hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ '--color-primary': '#7c6fff' } as React.CSSProperties}
                >
                  Save for This Session
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-border-subtle text-sm text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
