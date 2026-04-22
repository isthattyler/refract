import { X, Key } from 'lucide-react';

interface ApiKeyModalProps {
  onClose: () => void;
}

export function ApiKeyModal({ onClose }: ApiKeyModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-up">
      <div className="bg-bg-card border border-border-strong rounded-xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: '#f59e0b22',
                color: '#f59e0b',
              }}
            >
              <Key className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-text-primary">API Key Required</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-bg-secondary transition-all"
          >
            <X className="w-4 h-4 text-text-muted" />
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-text-secondary leading-relaxed">
            PromptForge requires an OpenCode Go API key to generate optimized prompts.
          </p>

          <div className="bg-bg-secondary rounded-lg p-4 border border-border-subtle">
            <h3 className="text-xs font-semibold text-text-primary mb-2">Setup Instructions:</h3>
            <ol className="text-xs text-text-secondary space-y-2 list-decimal list-inside">
              <li>Visit <a href="https://opencode.ai/auth" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline">opencode.ai/auth</a></li>
              <li>Sign in and subscribe to OpenCode Go</li>
              <li>Copy your API key from the console</li>
              <li>Create a <code className="px-1.5 py-0.5 bg-bg-card rounded font-mono text-[10px]">.env</code> file in the project root</li>
              <li>Add: <code className="block mt-1 px-2 py-1.5 bg-bg-card rounded font-mono text-[10px] text-[var(--color-primary)]">VITE_OPENCODE_GO_API_KEY=your_key_here</code></li>
              <li>Restart the development server</li>
            </ol>
          </div>

          <div className="flex gap-2 pt-2">
            <a
              href="https://opencode.ai/auth"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary)]/80 text-white text-sm font-medium text-center hover:brightness-110 transition-all"
            >
              Get API Key
            </a>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border-subtle text-sm text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
