import { useTranslation } from 'react-i18next'
import {
  OTHER_OPTION,
  getPlanSubSubTypePresets,
  getPlanSubTypePresets,
  getPlanTagPresets,
} from '@/lib/planPresets'
import type { PlanType } from '@/data/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { planSubSubTypeLabel, planSubTypeLabel, planTagLabel } from '@/lib/presetLabels'
import { cn } from '@/lib/utils'

interface PlanMetaFieldsProps {
  type: PlanType
  subType: string | null
  onSubTypeChange: (subType: string | null) => void
  subSubType: string | null
  onSubSubTypeChange: (subSubType: string | null) => void
  tags: string[]
  onTagsChange: (tags: string[]) => void
}

export function PlanMetaFields({
  type,
  subType,
  onSubTypeChange,
  subSubType,
  onSubSubTypeChange,
  tags,
  onTagsChange,
}: PlanMetaFieldsProps) {
  const { t } = useTranslation()
  const subTypeHeading =
    type === 'nutrition' ? t('plans:meta.goal') : t('plans:common.planTypeLabel')
  const subTypeOptions = getPlanSubTypePresets(type)
  const tagPresets = getPlanTagPresets(type)
  const subSubTypeOptions = type === 'workout' ? getPlanSubSubTypePresets(subType ?? '') : []
  const plainSubSubOptions = subSubTypeOptions.filter((option) => option !== OTHER_OPTION)
  const editingCustomSubSub = subSubType !== null && !plainSubSubOptions.includes(subSubType)

  function toggleTag(tag: string) {
    if (tags.includes(tag)) {
      onTagsChange(tags.filter((existing) => existing !== tag))
    } else {
      onTagsChange([...tags, tag])
    }
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-1.5">
        <p className="text-sm font-medium">{subTypeHeading}</p>
        <div role="group" aria-label={subTypeHeading} className="flex flex-wrap gap-2">
          {subTypeOptions.map((option) => {
            const isSelected = subType === option
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSubTypeChange(isSelected ? null : option)}
                className={cn(
                  'focus-ring rounded-md border px-3 py-1.5 text-sm font-medium transition-colors duration-150',
                  isSelected
                    ? 'bg-accent border-accent text-accent-foreground'
                    : 'border-border bg-background text-muted-foreground hover:bg-muted',
                )}
              >
                {planSubTypeLabel(t, option)}
              </button>
            )
          })}
        </div>
      </div>

      {subSubTypeOptions.length > 0 && (
        <div className="grid gap-1.5">
          <p className="text-sm font-medium">{t('plans:meta.subType')}</p>
          <div
            role="group"
            aria-label={t('plans:meta.subTypeGroupAria')}
            className="flex flex-wrap gap-2"
          >
            {plainSubSubOptions.map((option) => {
              const isSelected = subSubType === option
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSubSubTypeChange(isSelected ? null : option)}
                  className={cn(
                    'focus-ring rounded-md border px-3 py-1.5 text-sm font-medium transition-colors duration-150',
                    isSelected
                      ? 'bg-accent border-accent text-accent-foreground'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted',
                  )}
                >
                  {planSubSubTypeLabel(t, option)}
                </button>
              )
            })}
            <button
              type="button"
              aria-pressed={editingCustomSubSub}
              onClick={() => onSubSubTypeChange(editingCustomSubSub ? null : '')}
              className={cn(
                'focus-ring rounded-md border px-3 py-1.5 text-sm font-medium transition-colors duration-150',
                editingCustomSubSub
                  ? 'bg-accent border-accent text-accent-foreground'
                  : 'border-border bg-background text-muted-foreground hover:bg-muted',
              )}
            >
              {t('plans:meta.other')}
            </button>
          </div>
          {editingCustomSubSub && (
            <div className="grid gap-1.5">
              <Label htmlFor="plan-sub-subtype-custom">{t('plans:meta.customSubType')}</Label>
              <Input
                id="plan-sub-subtype-custom"
                value={subSubType ?? ''}
                placeholder={t('plans:meta.customSubTypePlaceholder')}
                onChange={(event) => onSubSubTypeChange(event.target.value)}
              />
            </div>
          )}
        </div>
      )}

      {tagPresets.length > 0 && (
        <div className="grid gap-1.5">
          <p className="text-sm font-medium">{t('plans:meta.tags')}</p>
          <div className="flex flex-wrap gap-2">
            {tagPresets.map((tag) => {
              const isSelected = tags.includes(tag)
              return (
                <Button
                  key={tag}
                  type="button"
                  variant={isSelected ? 'default' : 'outline'}
                  size="sm"
                  aria-pressed={isSelected}
                  onClick={() => toggleTag(tag)}
                >
                  {planTagLabel(t, tag)}
                </Button>
              )
            })}
          </div>
        </div>
      )}

      {(subType || subSubType || tags.length > 0) && (
        <div
          className="flex flex-wrap items-center gap-1.5"
          aria-label={t('plans:meta.selectedTagsAria')}
        >
          {subSubType && <Badge variant="secondary">{planSubSubTypeLabel(t, subSubType)}</Badge>}
          {subType && <Badge variant="secondary">{planSubTypeLabel(t, subType)}</Badge>}
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {planTagLabel(t, tag)}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
