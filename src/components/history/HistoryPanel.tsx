import { Trash2, RotateCcw, Download } from 'lucide-react';
import { HistoryEntry, TargetModel, OptimizerModel } from '@/types';
import { TARGET_MODELS, OPTIMIZER_MODELS } from '@/lib/constants';

interface HistoryPanelProps {
  history: HistoryEntry[];
  loading: boolean;
  onRestore: (item: HistoryEntry) => void;
  onDelete: (id: number) => void;
  onClearAll: () => void;
  onExport: () => void;
}

export function HistoryPanel({ history, loading, onRestore, onDelete, onClearAll, onExport }: HistoryPanelProps) {
  if (loading) {
    return (
      <div className="bg-bg-card border border-border-subtle rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-text-primary">Prompt History</span>
          <span className="text-xs text-text-muted font-mono">Loading...</span>
        </div>
        <div className="text-center py-8 text-text-muted text-sm">
          Loading history...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-bg-card border border-border-subtle rounded-xl p-5 mb-6 animate-fade-up">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-text-primary">Prompt History</span>
        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <>
              <button
                onClick={onExport}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-border-subtle text-xs text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all"
              >
                <Download className="w-3 h-3" />
                export
              </button>
              <button
                onClick={onClearAll}
                className="text-xs text-red-400/80 hover:text-red-400 font-mono transition-all"
              >
                clear all
              </button>
            </>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <p className="text-text-muted text-sm text-center py-8">
          No history yet
        </p>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}>
          {history.map((item) => (
            <HistoryItem
              key={item.id}
              item={item}
              onRestore={onRestore}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface HistoryItemProps {
  item: HistoryEntry;
  onRestore: (item: HistoryEntry) => void;
  onDelete: (id: number) => void;
}

function HistoryItem({ item, onRestore, onDelete }: HistoryItemProps) {
  const targetModel = TARGET_MODELS.find((m) => m.id === item.targetModel);
  const optimizerModel = OPTIMIZER_MODELS.find((m) => m.id === item.optimizerModel);

  return (
    <div className="bg-bg-secondary border border-border-subtle rounded-lg p-3 flex gap-3 items-start hover:border-border-strong transition-all">
      <div
        className="w-8 h-8 rounded-md flex items-center justify-center text-base flex-shrink-0"
        style={{
          backgroundColor: `${targetModel?.color}22`,
          color: targetModel?.color,
        }}
      >
        {targetModel?.icon}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="text-xs text-text-primary leading-relaxed mb-1 truncate">
          {item.originalPrompt}
        </div>
        <div className="text-[10px] text-text-muted font-mono flex items-center gap-2">
          <span>{targetModel?.label}</span>
          <span>·</span>
          <span>{optimizerModel?.label}</span>
          <span>·</span>
          <span>
            {new Date(item.timestamp).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        </div>
      </div>
      
      <div className="flex gap-1.5 flex-shrink-0">
        <button
          onClick={() => onRestore(item)}
          className="p-1.5 rounded border border-border-subtle text-text-secondary hover:text-text-primary hover:bg-bg-card transition-all"
          title="Restore"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
        <button
          onClick={() => onDelete(item.id)}
          className="p-1.5 rounded border border-red-500/22 text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-all"
          title="Delete"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
