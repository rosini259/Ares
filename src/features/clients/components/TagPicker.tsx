import type { ReactElement } from 'react'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useAllTags } from '../hooks/useAllTags'

export interface TagPickerProps {
  coachId: string
  value: string[]
  onChange: (tags: string[]) => void
}

export function TagPicker({ coachId, value, onChange }: TagPickerProps): ReactElement {
  const { data: tags, isPending } = useAllTags(coachId)
  const [customTag, setCustomTag] = useState('')

  function toggleTag(tag: string) {
    if (value.includes(tag)) {
      onChange(value.filter((existing) => existing !== tag))
    } else {
      onChange([...value, tag])
    }
  }

  function addCustomTag() {
    const tag = customTag.trim()
    const alreadySelected = value.some((existing) => existing.toLowerCase() === tag.toLowerCase())
    if (tag !== '' && !alreadySelected) {
      onChange([...value, tag])
    }
    setCustomTag('')
  }

  if (isPending) {
    return (
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-7 w-20" />
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-7 w-16" />
      </div>
    )
  }

  const availableTags = Array.from(new Set([...(tags ?? []), ...value]))

  return (
    <div className="grid gap-2">
      <div role="group" aria-label="Select tags" className="flex flex-wrap gap-2">
        {availableTags.map((tag) => {
          const selected = value.includes(tag)
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={selected}
              onClick={() => toggleTag(tag)}
              className={cn(
                'focus-ring rounded-sm px-2 py-1 text-xs font-medium transition-colors duration-150',
                selected
                  ? 'bg-accent text-accent-foreground'
                  : 'bg-background text-muted-foreground hover:bg-muted border',
              )}
            >
              {tag}
            </button>
          )
        })}
      </div>
      {availableTags.length === 0 && <p className="text-muted-foreground text-xs">No tags yet.</p>}
      <div className="flex items-center gap-2">
        <Input
          value={customTag}
          onChange={(event) => setCustomTag(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              addCustomTag()
            }
          }}
          placeholder="Add a custom tag"
          aria-label="Custom tag"
          className="h-8"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addCustomTag}
          aria-label="Add custom tag"
        >
          <Plus className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
        </Button>
      </div>
    </div>
  )
}
