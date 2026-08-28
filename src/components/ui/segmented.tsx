import type { ReactElement } from 'react'
import { cn } from '@/lib/utils'

export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

interface SegmentedControlProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: readonly SegmentedOption<T>[]
  label: string
  className?: string
}

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: SegmentedControlProps<T>): ReactElement {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex w-full justify-around rounded-md border p-1', className)}
    >
      {options.map((option) => {
        const isSelected = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              'segmented-option',
              isSelected ? 'segmented-option-active' : 'segmented-option-default',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
