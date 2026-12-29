"use client";

interface FilterChip {
  label: string;
  onRemove: () => void;
}

interface FilterChipsProps {
  chips: FilterChip[];
  onClearAll?: () => void;
}

export function FilterChips({ chips, onClearAll }: FilterChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {chips.map((chip, i) => (
        <span
          key={i}
          className="inline-flex items-center gap-1.5 bg-gold text-black/85 text-[13px] font-semibold px-4 py-1.5 rounded-full whitespace-nowrap flex-shrink-0 shadow-xs"
        >
          {chip.label}
          <button
            onClick={chip.onRemove}
            aria-label={`Remove ${chip.label} filter`}
            className="hover:opacity-70 transition-opacity leading-none"
          >
            ×
          </button>
        </span>
      ))}
      {chips.length >= 2 && onClearAll && (
        <button
          onClick={onClearAll}
          className="text-[13px] text-purple font-semibold whitespace-nowrap flex-shrink-0 underline underline-offset-2 hover:text-purple-hover transition-colors cursor-pointer"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
