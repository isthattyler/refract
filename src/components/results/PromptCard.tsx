import { Copy, Check } from 'lucide-react';
import { OptimizedVersion } from '@/types';
import { TECHNIQUES } from '@/lib/constants';
import { Card, CardHeader, CardContent, Badge } from '@/components/ui';

interface PromptCardProps {
  version: OptimizedVersion;
  index: number;
  copied: boolean;
  onCopy: (text: string) => void;
}

export function PromptCard({ version, index, copied, onCopy }: PromptCardProps) {
  const colors = ['#cc785c', '#74aa9c', '#7c6fff'];
  const color = colors[index % 3];

  return (
    <Card accentColor={color} className="flex flex-col h-full animate-fade-up" style={{ animationDelay: `${index * 0.1}s` }}>
      <CardHeader accentColor={color}>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-extrabold font-mono"
              style={{
                backgroundColor: `${color}22`,
                borderColor: `${color}44`,
                borderWidth: '1px',
                color: color,
              }}
            >
              V{index + 1}
            </div>
            <span className="text-sm font-bold text-text-primary font-sans">
              {version.title}
            </span>
          </div>
          
          <button
            onClick={() => onCopy(version.prompt)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-mono transition-all"
            style={{
              backgroundColor: copied ? `${color}33` : 'transparent',
              borderColor: `${color}44`,
              color: copied ? color : 'var(--text-muted)',
            }}
          >
            {copied ? (
              <>
                <Check className="w-3 h-3" />
                copied
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                copy
              </>
            )}
          </button>
        </div>
        
        <div className="flex gap-1.5 flex-wrap">
          {version.techniques.map((techId) => {
            const tech = TECHNIQUES.find((t) => t.id === techId);
            if (!tech) return null;
            return (
              <Badge key={techId} color={tech.color}>
                <span>{tech.icon}</span>
                <span>{tech.label}</span>
              </Badge>
            );
          })}
        </div>
      </CardHeader>

      <CardContent>
        {/* Prompt text */}
        <div
          className="bg-bg-secondary rounded-lg p-3.5 border border-border-subtle font-mono text-sm leading-relaxed text-text-secondary mb-3.5 max-h-48 overflow-y-auto whitespace-pre-wrap break-words"
          style={{ scrollbarWidth: 'thin' }}
        >
          {version.prompt}
        </div>

        {/* Explanation */}
        <div className="mb-3">
          <div className="text-[10px] text-text-muted font-mono uppercase tracking-wider mb-1.5">
            Why it works
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            {version.explanation}
          </p>
        </div>

        {/* Improvements */}
        {version.improvements && version.improvements.length > 0 && (
          <div>
            <div className="text-[10px] text-text-muted font-mono uppercase tracking-wider mb-1.5">
              Key changes
            </div>
            <ul className="space-y-1">
              {version.improvements.map((imp, i) => (
                <li key={i} className="flex gap-2 text-xs text-text-secondary leading-relaxed">
                  <span style={{ color }} className="flex-shrink-0">→</span>
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
