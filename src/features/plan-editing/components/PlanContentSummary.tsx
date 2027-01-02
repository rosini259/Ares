import { useTranslation } from 'react-i18next'
import type { PlanContent } from '@/data/types'
import { formatDecimal } from '@/i18n/format'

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

export function PlanContentSummary({ content }: PlanContentSummaryProps) {
  const { t } = useTranslation()
  if ('exercises' in content) {
    return <p className="text-muted-foreground truncate text-sm">{exerciseSummary(content)}</p>
  }
  return (
    <p className="text-muted-foreground truncate text-sm">
      {t('plans:summary.macros', {
        kcal: formatDecimal(content.targetCalories),
        protein: formatDecimal(content.targetMacros.protein),
        carbs: formatDecimal(content.targetMacros.carbs),
        fat: formatDecimal(content.targetMacros.fat),
      })}
    </p>
  )
}
