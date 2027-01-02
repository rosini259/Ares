import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@/components/ui/segmented'
import type { PlanType } from '@/data/types'
import { planTypeLabel } from '@/lib/presetLabels'

const PLAN_TYPE_VALUES: PlanType[] = ['workout', 'nutrition', 'cardio']

interface PlanTypePickerProps {
  value: PlanType
  onChange: (type: PlanType) => void
}

export function PlanTypePicker({ value, onChange }: PlanTypePickerProps) {
  const { t } = useTranslation()
  const options = PLAN_TYPE_VALUES.map((type) => ({
    value: type,
    label: planTypeLabel(t, type),
  }))
  return (
    <SegmentedControl
      value={value}
      onChange={onChange}
      options={options}
      label={t('plans:common.planTypeLabel')}
    />
  )
}
