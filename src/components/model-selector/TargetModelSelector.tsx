import { TARGET_MODELS } from '@/lib/constants';
import { TargetModelId } from '@/types';
import { useAppStore } from '@/stores/app-store';

export function TargetModelSelector() {
  const selectedModel = useAppStore((state) => state.selectedTargetModel);
  const setSelectedModel = useAppStore((state) => state.setSelectedTargetModel);

  return (
    <div className="mb-6">
      <label className="block text-xs text-text-muted font-mono uppercase tracking-widest mb-3">
        Optimize For
      </label>
      <div className="flex flex-wrap gap-2">
        {TARGET_MODELS.map((model) => (
          <button
            key={model.id}
            onClick={() => setSelectedModel(model.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-200 flex-shrink-0 ${
              selectedModel === model.id
                ? 'transform -translate-y-0.5'
                : 'hover:border-opacity-50'
            }`}
            style={{
              backgroundColor: selectedModel === model.id ? `${model.color}22` : 'transparent',
              borderColor: selectedModel === model.id ? `${model.color}88` : 'var(--border-subtle)',
            }}
          >
            <span
              className="text-lg"
              style={{ color: model.color }}
            >
              {model.icon}
            </span>
            <div className="text-left">
              <div
                className="text-xs font-bold"
                style={{ color: selectedModel === model.id ? model.color : 'var(--text-primary)' }}
              >
                {model.label}
              </div>
              <div className="text-[10px] text-text-muted font-mono whitespace-nowrap">
                {model.description}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
