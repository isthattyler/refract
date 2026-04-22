import { OptimizedVersion } from '@/types';
import { PromptCard } from './PromptCard';

interface ResultsGridProps {
  versions: OptimizedVersion[];
  copiedIndex: number | null;
  onCopy: (text: string, index: number) => void;
  viewMode: 'compare' | 'stacked';
}

export function ResultsGrid({ versions, copiedIndex, onCopy, viewMode }: ResultsGridProps) {
  return (
    <div
      className="gap-4"
      style={{
        display: 'grid',
        gridTemplateColumns: viewMode === 'compare' ? 'repeat(3, 1fr)' : '1fr',
      }}
    >
      {versions.map((version, index) => (
        <PromptCard
          key={version.id}
          version={version}
          index={index}
          copied={copiedIndex === index}
          onCopy={(text) => onCopy(text, index)}
        />
      ))}
    </div>
  );
}
