import type { ReactElement, ReactNode } from 'react'
import { useId } from 'react'

export interface FilterChipOption<T extends string> {
  value: T
  label: string
}

interface FilterChipGroupProps<T extends string> {
  label: string
  options: readonly FilterChipOption<T>[]
  selected: readonly T[]
  onToggle: (value: T) => void
  trailing?: ReactNode
}

export function FilterChipGroup<T extends string>({
  label,
  options,
  selected,
  onToggle,
  trailing,
}: FilterChipGroupProps<T>): ReactElement {
  const labelId = useId()
  return (
    <div role="group" aria-labelledby={labelId} className="mb-4 flex flex-wrap items-center gap-2">
      <span id={labelId} className="text-muted-foreground text-sm font-medium">
        {label}
      </span>
      {options.map((option) => {
        const isSelected = selected.includes(option.value)
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onToggle(option.value)}
            className={
              isSelected ? 'filter-chip filter-chip-selected' : 'filter-chip filter-chip-default'
            }
          >
            {option.label}
          </button>
        )
      })}
      {trailing}
    </div>
  )
}
