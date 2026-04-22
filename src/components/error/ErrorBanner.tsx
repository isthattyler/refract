import { AlertCircle, X } from 'lucide-react';
import { ApiError } from '@/types';

interface ErrorBannerProps {
  error: ApiError;
  onDismiss: () => void;
}

export function ErrorBanner({ error, onDismiss }: ErrorBannerProps) {
  const getStyles = () => {
    switch (error.type) {
      case 'missing_key':
        return {
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/30',
          text: 'text-amber-400',
          icon: '#f59e0b',
        };
      case 'unauthorized':
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-500/30',
          text: 'text-red-400',
          icon: '#ef4444',
        };
      case 'rate_limited':
        return {
          bg: 'bg-orange-500/10',
          border: 'border-orange-500/30',
          text: 'text-orange-400',
          icon: '#f97316',
        };
      case 'network_error':
        return {
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/30',
          text: 'text-blue-400',
          icon: '#3b82f6',
        };
      default:
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-500/30',
          text: 'text-red-400',
          icon: '#ef4444',
        };
    }
  };

  const styles = getStyles();

  return (
    <div
      className={`mt-3 px-4 py-3 rounded-lg border flex items-start gap-3 ${styles.bg} ${styles.border}`}
    >
      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: styles.icon }} />
      <div className="flex-1">
        <p className={`text-xs ${styles.text}`}>{error.message}</p>
        {error.rawResponse && (
          <details className="mt-2">
            <summary className="text-[10px] text-text-muted font-mono cursor-pointer hover:text-text-secondary">
              Show raw response
            </summary>
            <pre className="mt-2 p-2 bg-bg-secondary rounded text-[10px] font-mono text-text-secondary overflow-x-auto whitespace-pre-wrap break-words">
              {error.rawResponse}
            </pre>
          </details>
        )}
      </div>
      <button
        onClick={onDismiss}
        className="p-1 rounded hover:bg-black/20 transition-all flex-shrink-0"
      >
        <X className="w-3 h-3 text-text-muted" />
      </button>
    </div>
  );
}
