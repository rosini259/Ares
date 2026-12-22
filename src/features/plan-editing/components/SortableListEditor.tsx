import type { ReactElement, ReactNode } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SortableItem } from '@/components/shared/SortableItem'

export interface SortableRow {
  id: string
}

interface SortableListEditorProps<T extends SortableRow> {
  rows: T[]
  rowLabel: (index: number) => string
  removeAriaLabel: (index: number) => string
  onReorder: (fromIndex: number, toIndex: number) => void
  onRemove: (index: number) => void
  onAdd: () => void
  addLabel: string
  canRemove?: (index: number) => boolean
  children: (row: T, index: number) => ReactNode
}

export function SortableListEditor<T extends SortableRow>({
  rows,
  rowLabel,
  removeAriaLabel,
  onReorder,
  onRemove,
  onAdd,
  addLabel,
  canRemove,
  children,
}: SortableListEditorProps<T>): ReactElement {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) {
      return
    }
    const fromIndex = rows.findIndex((row) => row.id === active.id)
    const toIndex = rows.findIndex((row) => row.id === over.id)
    if (fromIndex !== -1 && toIndex !== -1) {
      onReorder(fromIndex, toIndex)
    }
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={rows.map((row) => row.id)} strategy={verticalListSortingStrategy}>
        <div className="grid gap-3">
          {rows.map((row, index) => {
            const removable = canRemove ? canRemove(index) : true
            return (
              <SortableItem
                key={row.id}
                id={row.id}
                label={rowLabel(index)}
                removeAction={
                  removable && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onRemove(index)}
                      aria-label={removeAriaLabel(index)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
                    </Button>
                  )
                }
              >
                {children(row, index)}
              </SortableItem>
            )
          })}
        </div>
      </SortableContext>

      <Button type="button" variant="outline" onClick={onAdd}>
        <Plus className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
        {addLabel}
      </Button>
    </DndContext>
  )
}
