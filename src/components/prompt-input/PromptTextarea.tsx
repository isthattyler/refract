import { useState } from 'react';
import { TARGET_MODELS } from '@/lib/constants';
import { TargetModelId } from '@/types';
import { MAX_PROMPT_LENGTH } from '@/lib/constants';

interface PromptTextareaProps {
  value: string;
  onChange: (value: string) => void;
  targetModel: TargetModelId;
  disabled?: boolean;
  onSubmit: () => void;
}

export function PromptTextarea({ value, onChange, targetModel, disabled, onSubmit }: PromptTextareaProps) {
  const [isFocused, setIsFocused] = useState(false);
  const model = TARGET_MODELS.find((m) => m.id === targetModel);

  const charCount = value.length;
  const isOverLimit = charCount > MAX_PROMPT_LENGTH;
  const remainingChars = MAX_PROMPT_LENGTH - charCount;

  return (
    <div className="mb-4">
      <label className="block text-xs text-text-muted font-mono uppercase tracking-widest mb-2.5">
        Your Original Prompt
      </label>
      
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        disabled={disabled}
        placeholder="Enter any prompt you want to optimize — a question, instruction, task, creative brief, anything..."
        className="w-full bg-bg-secondary border rounded-lg px-4 py-4 text-sm font-mono leading-relaxed text-text-primary placeholder:text-text-muted resize-y min-h-[120px] transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          borderColor: isFocused ? (model ? `${model.color}66` : 'var(--border-strong)') : 'var(--border-subtle)',
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            onSubmit();
          }
        }}
      />
      
      <div className="flex items-center justify-between mt-1.5">
        <div className="text-[10px] text-text-muted font-mono">
          ⌘↵ to generate
        </div>
        
        <div className={`text-[10px] font-mono ${isOverLimit ? 'text-red-400' : 'text-text-muted'}`}>
          {charCount.toLocaleString()} / {MAX_PROMPT_LENGTH.toLocaleString()}
          {remainingChars <= 200 && remainingChars > 0 && (
            <span className="ml-2 text-amber-400">({remainingChars} remaining)</span>
          )}
          {isOverLimit && (
            <span className="ml-2 text-red-400 font-semibold">
              ({Math.abs(remainingChars)} over limit)
            </span>
          )}
        </div>
      </div>

      {isOverLimit && (
        <div className="mt-2 px-3 py-2 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
          Prompt exceeds maximum length. Please shorten your input.
        </div>
      )}
    </div>
  );
}
