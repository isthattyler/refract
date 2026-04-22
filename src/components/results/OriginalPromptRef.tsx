import { TargetModel, OptimizerModel } from '@/types';

interface OriginalPromptRefProps {
  originalPrompt: string;
  targetModel: TargetModel;
  optimizerModel: OptimizerModel;
}

export function OriginalPromptRef({ originalPrompt, targetModel, optimizerModel }: OriginalPromptRefProps) {
  return (
    <div className="bg-bg-card border border-border-subtle rounded-lg px-5 py-4 flex gap-3 items-start mb-5">
      <span className="text-[10px] text-text-muted font-mono uppercase tracking-wider flex-shrink-0 pt-0.5">
        original
      </span>
      <p className="text-xs text-text-secondary leading-relaxed font-mono flex-1">
        {originalPrompt}
      </p>
      <div
        className="flex-shrink-0 px-2 py-0.5 rounded text-[10px] font-mono flex items-center gap-1.5"
        style={{
          backgroundColor: `${targetModel.color}22`,
          color: targetModel.color,
          border: `1px solid ${targetModel.color}44`,
        }}
      >
        <span>{targetModel.icon}</span>
        <span>{targetModel.label}</span>
      </div>
    </div>
  );
}
