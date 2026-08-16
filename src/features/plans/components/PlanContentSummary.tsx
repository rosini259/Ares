import type { ReactElement } from 'react'
import type { PlanContent } from '@/data/types'

interface PlanContentSummaryProps {
  content: PlanContent
}

function exerciseSummary(content: Extract<PlanContent, { exercises: unknown[] }>): string {
  return content.exercises
    .map((exercise) => {
      const name = 'name' in exercise ? exercise.name : ''
      return name
    })
    .join(', ')
}

export function PlanContentSummary({ content }: PlanContentSummaryProps): ReactElement {
  if ('exercises' in content) {
    return <p className="text-muted-foreground truncate text-sm">{exerciseSummary(content)}</p>
  }
  return (
    <p className="text-muted-foreground truncate text-sm">
      {content.targetCalories} kcal · P {content.targetMacros.protein} · C{' '}
      {content.targetMacros.carbs} · F {content.targetMacros.fat}
    </p>
  )
}
