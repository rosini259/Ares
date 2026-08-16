import type { ReactElement } from 'react'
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
}: PlanMetaFieldsProps): ReactElement {
  const planTypeLabel = type === 'nutrition' ? 'Goal' : 'Plan type'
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
        <p className="text-sm font-medium">{planTypeLabel}</p>
        <div role="group" aria-label={planTypeLabel} className="flex flex-wrap gap-2">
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
                {option}
              </button>
            )
          })}
        </div>
      </div>

      {subSubTypeOptions.length > 0 && (
        <div className="grid gap-1.5">
          <p className="text-sm font-medium">Sub type</p>
          <div role="group" aria-label="Plan sub-type" className="flex flex-wrap gap-2">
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
                  {option}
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
              Other
            </button>
          </div>
          {editingCustomSubSub && (
            <div className="grid gap-1.5">
              <Label htmlFor="plan-sub-subtype-custom">Custom sub-type</Label>
              <Input
                id="plan-sub-subtype-custom"
                value={subSubType ?? ''}
                placeholder="e.g. lower body focus"
                onChange={(event) => onSubSubTypeChange(event.target.value)}
              />
            </div>
          )}
        </div>
      )}

      {tagPresets.length > 0 && (
        <div className="grid gap-1.5">
          <p className="text-sm font-medium">Tags</p>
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
                  {tag}
                </Button>
              )
            })}
          </div>
        </div>
      )}

      {(subType || subSubType || tags.length > 0) && (
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Selected plan tags">
          {subSubType && <Badge variant="secondary">{subSubType}</Badge>}
          {subType && <Badge variant="secondary">{subType}</Badge>}
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
