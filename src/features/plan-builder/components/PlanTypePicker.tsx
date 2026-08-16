import type { ReactElement } from 'react'
import type { PlanType } from '@/data/types'
import { cn } from '@/lib/utils'

const PLAN_TYPE_OPTIONS: { value: PlanType; label: string }[] = [
  { value: 'workout', label: 'Workout' },
  { value: 'nutrition', label: 'Nutrition' },
  { value: 'cardio', label: 'Cardio' },
]

interface PlanTypePickerProps {
  value: PlanType
  onChange: (type: PlanType) => void
}

export function PlanTypePicker({ value, onChange }: PlanTypePickerProps): ReactElement {
  return (
    <div
      role="group"
      aria-label="Plan type"
      className="flex w-full justify-around rounded-md border p-1"
    >
      {PLAN_TYPE_OPTIONS.map((option) => {
        const isSelected = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              'focus-ring rounded-md px-2 py-1.5 text-sm font-medium transition-all duration-200',
              isSelected
                ? 'bg-accent text-accent-foreground flex-2'
                : 'bg-background text-muted-foreground hover:bg-muted flex-1',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
