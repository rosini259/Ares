import type { ReactElement } from 'react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useActivityLog } from '@/features/clients/hooks/useActivityLog'
import { formatDate } from '@/lib/utils'

const INITIAL_VISIBLE_ENTRIES = 5

interface ClientActivitySectionProps {
  clientId: string
}

export function ClientActivitySection({ clientId }: ClientActivitySectionProps): ReactElement {
  const { data: entries, isPending } = useActivityLog(clientId)
  const [showAll, setShowAll] = useState(false)

  const allEntries = entries ?? []
  const visibleEntries = showAll ? allEntries : allEntries.slice(0, INITIAL_VISIBLE_ENTRIES)

  return (
    <section aria-labelledby="overview-activity-heading">
      <h2 id="overview-activity-heading" className="font-heading mb-3 text-lg font-semibold">
        Activity
      </h2>
      {isPending ? (
        <div className="grid gap-3">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      ) : allEntries.length > 0 ? (
        <>
          <ul id="overview-activity-list" className="grid gap-3">
            {visibleEntries.map((entry) => (
              <li
                key={entry.id}
                className="bg-card flex flex-wrap items-baseline justify-between gap-2 rounded-md border p-4"
              >
                <span className="text-sm">{entry.description}</span>
                <span className="text-muted-foreground text-xs">{formatDate(entry.timestamp)}</span>
              </li>
            ))}
          </ul>
          {allEntries.length > INITIAL_VISIBLE_ENTRIES ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-3"
              aria-expanded={showAll}
              aria-controls="overview-activity-list"
              onClick={() => setShowAll((previous) => !previous)}
            >
              {showAll
                ? `Show latest ${INITIAL_VISIBLE_ENTRIES}`
                : `Show all (${allEntries.length})`}
            </Button>
          ) : null}
        </>
      ) : (
        <p className="text-muted-foreground text-sm">No activity yet.</p>
      )}
    </section>
  )
}
