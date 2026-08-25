import type { ReactElement } from 'react'
import { SegmentedControl } from '@/components/ui/segmented'
import type { PlanType } from '@/data/types'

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
    <SegmentedControl
      value={value}
      onChange={onChange}
      options={PLAN_TYPE_OPTIONS}
      label="Plan type"
    />
  )
}
