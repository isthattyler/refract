import { Sun, Moon, History } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { useTheme } from '@/hooks/useTheme';

interface HeaderProps {
  onToggleHistory: () => void;
  historyCount: number;
}

export function Header({ onToggleHistory, historyCount }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const showHistory = useAppStore((state) => state.showHistory);

  const toggleTheme = () => {
    const themes: ('dark' | 'light' | 'system')[] = ['dark', 'light', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    setTheme(nextTheme);
  };

  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Sun;

  return (
    <header className="py-10 flex items-start justify-between">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-xl"
            style={{
              background: 'linear-gradient(135deg, #cc785c, #7c6fff)',
            }}
          >
            ⟡
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            PromptForge
          </h1>
        </div>
        <p className="text-xs text-text-muted font-mono">
          AI prompt optimizer · multi-model · v2.0
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-border-subtle text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all"
          title={`Theme: ${theme}`}
        >
          <ThemeIcon className="w-4 h-4" />
        </button>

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
