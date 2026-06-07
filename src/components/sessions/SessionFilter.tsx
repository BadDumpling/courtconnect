'use client';

type SportFilter = 'all' | 'tennis' | 'pickleball';

interface SessionFilterProps {
  value: SportFilter;
  onChange: (filter: SportFilter) => void;
}

const FILTERS: { label: string; value: SportFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Tennis', value: 'tennis' },
  { label: 'Pickleball', value: 'pickleball' },
];

export default function SessionFilter({ value, onChange }: SessionFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filter sessions by sport"
      className="inline-flex rounded-full border border-green-600 overflow-hidden"
    >
      {FILTERS.map((filter, index) => {
        const isActive = value === filter.value;
        const isFirst = index === 0;
        const isLast = index === FILTERS.length - 1;

        return (
          <button
            key={filter.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(filter.value)}
            className={[
              'px-4 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-1',
              // Dividers between buttons
              !isFirst ? 'border-l border-green-600' : '',
              // Rounded ends
              isFirst ? 'rounded-l-full' : '',
              isLast ? 'rounded-r-full' : '',
              // Active vs inactive styles
              isActive
                ? 'bg-green-600 text-white'
                : 'bg-white text-green-700 hover:bg-green-50',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}

export type { SportFilter, SessionFilterProps };
