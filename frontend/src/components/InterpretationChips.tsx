import type { InterpretedChip } from '@/types/ProductSearch'

interface Props {
  chips: InterpretedChip[]
  onRemove: (chip: InterpretedChip) => void
}

/** The filters the search read out of the query, each removable. */
export default function InterpretationChips({ chips, onRemove }: Props) {
  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2 mt-3">
      {chips.map((chip) => (
        <span
          key={`${chip.facet}:${chip.value}`}
          title={`From "${chip.matched}"`}
          className="inline-flex items-center gap-1 rounded-full bg-cyan-50 border border-cyan-200 pl-3 pr-1 py-0.5 text-xs font-medium text-cyan-800"
        >
          {chip.facet_name}: {chip.label}
          <button
            type="button"
            onClick={() => onRemove(chip)}
            aria-label={`Remove ${chip.facet_name}: ${chip.label}`}
            className="rounded-full w-5 h-5 inline-flex items-center justify-center hover:bg-cyan-100 cursor-pointer"
          >
            ×
          </button>
        </span>
      ))}
    </div>
  )
}
