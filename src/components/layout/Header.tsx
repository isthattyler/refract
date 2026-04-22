import { Sun, Moon, History, Key, Check } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { useTheme } from '@/hooks/useTheme';
import { Logo } from './Logo';

interface HeaderProps {
  onToggleHistory: () => void;
  historyCount: number;
  onToggleApiKey: () => void;
  hasApiKey: boolean;
}

export function Header({ onToggleHistory, historyCount, onToggleApiKey, hasApiKey }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const showHistory = useAppStore((state) => state.showHistory);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const ThemeIcon = theme === 'dark' ? Moon : Sun;

  return (
    <header className="py-10 flex items-start justify-between">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Logo animated={true} />
          <h1 className="text-2xl font-extrabold tracking-tight">
            Refract
          </h1>
        </div>
        <p className="text-xs text-text-muted font-mono">
          AI prompt optimizer · multi-model · v2.0
        </p>
      </div>

      <div className="flex items-center gap-2">
        {/* API Key Status Button */}
        <button
          onClick={onToggleApiKey}
          className={`p-2 rounded-lg border transition-all ${
            hasApiKey
              ? 'border-green-500/30 text-green-400 hover:bg-green-500/10'
              : 'border-amber-500/30 text-amber-400 hover:bg-amber-500/10'
          }`}
          title={hasApiKey ? 'API key configured' : 'API key required'}
        >
          {hasApiKey ? (
            <Check className="w-4 h-4" />
          ) : (
            <Key className="w-4 h-4" />
          )}
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-border-subtle text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all"
          title={`Theme: ${theme}`}
        >
          <ThemeIcon className="w-4 h-4" />
        </button>

        {/* History Toggle */}
        <button
          onClick={onToggleHistory}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-mono transition-all ${
            showHistory
              ? 'bg-bg-secondary border-border-strong text-text-primary'
              : 'bg-transparent border-border-subtle text-text-secondary hover:bg-bg-secondary'
          }`}
        >
          <History className="w-4 h-4" />
          history
          {historyCount > 0 && (
            <span
              className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
              style={{
                backgroundColor: '#cc785c33',
                color: '#cc785c',
              }}
            >
              {historyCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );

}
