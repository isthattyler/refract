import { TECHNIQUES } from '@/lib/constants';
import { TechniqueId } from '@/types';

export function TechniqueLegend() {
  return (
    <div className="flex items-center gap-2 flex-wrap mb-5">
      <span className="text-[10px] text-text-muted font-mono">techniques:</span>
      {TECHNIQUES.map((technique) => (
        <TechniqueBadge key={technique.id} technique={technique} />
      ))}
    </div>
  );
}

function TechniqueBadge({ technique }: { technique: { id: TechniqueId; label: string; color: string; icon: string } }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold"
      style={{
        backgroundColor: `${technique.color}22`,
        color: technique.color,
        border: `1px solid ${technique.color}44`,
      }}
    >
      <span>{technique.icon}</span>
      <span>{technique.label}</span>
    </span>
  );
}
