import type { ReactElement } from 'react'
import type { PlanContent, PlanType } from '@/data/types'
import { CardioContentForm } from './CardioContentForm'
import { NutritionContentForm } from './NutritionContentForm'
import { WorkoutContentForm } from './WorkoutContentForm'

interface PlanContentFormProps {
  type: PlanType
  initialContent?: PlanContent
  submitLabel: string
  isSubmitting: boolean
  error: string | null
  onSubmit: (content: PlanContent) => void
  submitDisabled?: boolean
  onDirtyChange?: (dirty: boolean) => void
}

export function PlanContentForm({
  type,
  submitDisabled,
  onDirtyChange,
  ...props
}: PlanContentFormProps): ReactElement {
  const contentProps = { ...props, submitDisabled, onDirtyChange }
  if (type === 'workout') {
    return <WorkoutContentForm {...contentProps} />
  }
  if (type === 'nutrition') {
    return <NutritionContentForm {...contentProps} />
  }
  return <CardioContentForm {...contentProps} />
}
