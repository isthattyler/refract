import { ChevronDown } from 'lucide-react';
import { OPTIMIZER_MODELS } from '@/lib/constants';
import { useAppStore } from '@/stores/app-store';

export function OptimizerModelSelector() {
  const selectedModel = useAppStore((state) => state.selectedOptimizerModel);
  const setSelectedModel = useAppStore((state) => state.setSelectedOptimizerModel);
  const requestCount = useAppStore((state) => state.usage.requestCount);
  const rateLimitStatus = useAppStore((state) => state.usage.rateLimitStatus);

  const selected = OPTIMIZER_MODELS.find((m) => m.id === selectedModel);

  return (
    <div className="mb-6">
      <label className="block text-xs text-text-muted font-mono uppercase tracking-widest mb-3">
        Generate With
      </label>
      
      <div className="flex items-center gap-4">
        {/* Model dropdown */}
        <div className="relative">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value as typeof selectedModel)}
            className="appearance-none bg-bg-secondary border border-border-subtle rounded-lg px-4 py-2.5 pr-10 text-sm font-medium text-text-primary cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition-all"
            style={{
              backgroundImage: 'none',
            }}
          >
            {OPTIMIZER_MODELS.map((model) => (
              <option key={model.id} value={model.id}>
                {model.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none"
          />
        </div>

        {/* Model description */}
        {selected && (
          <div className="text-xs text-text-muted font-mono">
            {selected.description}
          </div>
        )}

        {/* Usage indicator */}
        <div className="ml-auto flex items-center gap-3">
          <div className="text-xs text-text-muted font-mono">
            {requestCount} request{requestCount !== 1 ? 's' : ''} this session
          </div>
          
          <div
            className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide"
            style={{
              backgroundColor: rateLimitStatus === 'healthy' ? '#22c55e22' : rateLimitStatus === 'approaching' ? '#f59e0b22' : '#ef444422',
              color: rateLimitStatus === 'healthy' ? '#22c55e' : rateLimitStatus === 'approaching' ? '#f59e0b' : '#ef4444',
              border: `1px solid ${rateLimitStatus === 'healthy' ? '#22c55e44' : rateLimitStatus === 'approaching' ? '#f59e0b44' : '#ef444444'}`,
            }}
          >
            {rateLimitStatus === 'healthy' ? 'Healthy' : rateLimitStatus === 'approaching' ? 'Approaching Limit' : 'Rate Limited'}
          </div>
        </div>
      </div>
    </div>
  );
}
