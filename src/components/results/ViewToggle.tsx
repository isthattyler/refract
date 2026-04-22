interface ViewToggleProps {
  activeTab: 'compare' | 'stacked';
  onChange: (tab: 'compare' | 'stacked') => void;
}

export function ViewToggle({ activeTab, onChange }: ViewToggleProps) {
  return (
    <div className="flex gap-0.5 mb-5 bg-bg-card border border-border-subtle rounded-lg p-1 w-fit">
      <button
        onClick={() => onChange('compare')}
        className={`px-4 py-1.5 rounded-md text-xs font-mono uppercase tracking-wide transition-all ${
          activeTab === 'compare'
            ? 'bg-bg-secondary text-text-primary'
            : 'text-text-muted hover:text-text-secondary'
        }`}
      >
        ⊞ Side by Side
      </button>
      <button
        onClick={() => onChange('stacked')}
        className={`px-4 py-1.5 rounded-md text-xs font-mono uppercase tracking-wide transition-all ${
          activeTab === 'stacked'
            ? 'bg-bg-secondary text-text-primary'
            : 'text-text-muted hover:text-text-secondary'
        }`}
      >
        ≡ Stacked
      </button>
    </div>
  );
}
