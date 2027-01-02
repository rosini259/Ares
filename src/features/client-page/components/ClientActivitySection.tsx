import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { ActivityLogEntry } from '@/data/types'
import { useActivityLog } from '@/features/clients/hooks/useActivityLog'
import { formatNumber } from '@/i18n/format'
import { formatDate } from '@/lib/utils'

const INITIAL_VISIBLE_ENTRIES = 5

interface ClientActivitySectionProps {
  clientId: string
}

interface ActivityBodyProps {
  entries: ActivityLogEntry[] | undefined
  isPending: boolean
  isError: boolean
  onRetry: () => void
}

function ActivityBody({ entries, isPending, isError, onRetry }: ActivityBodyProps) {
  const { t } = useTranslation()
  const [showAll, setShowAll] = useState(false)
  const allEntries = entries ?? []
  const visibleEntries = showAll ? allEntries : allEntries.slice(0, INITIAL_VISIBLE_ENTRIES)

  if (isPending) {
    return (
      <div className="grid gap-3">
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
      </div>
    )
  }
  if (isError) {
    return (
      <QueryErrorState
        message={t('clientPage:activity.loadError')}
        onRetry={onRetry}
        className="border-0 p-0"
      />
    )
  }
  if (allEntries.length === 0) {
    return <p className="text-muted-foreground text-sm">{t('clientPage:activity.empty')}</p>
  }
  return (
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
            ? t('clientPage:activity.showLatest', {
                count: INITIAL_VISIBLE_ENTRIES,
                value: formatNumber(INITIAL_VISIBLE_ENTRIES),
              })
            : t('clientPage:activity.showAll', {
                count: allEntries.length,
                value: formatNumber(allEntries.length),
              })}
        </Button>
      ) : null}
    </>
  )
}

export function ClientActivitySection({ clientId }: ClientActivitySectionProps) {
  const { t } = useTranslation()
  const { data: entries, isPending, isError, refetch } = useActivityLog(clientId)

  return (
    <section aria-labelledby="overview-activity-heading">
      <h2 id="overview-activity-heading" className="font-heading mb-3 text-lg font-semibold">
        {t('clientPage:activity.heading')}
      </h2>
      <ActivityBody
        entries={entries}
        isPending={isPending}
        isError={isError}
        onRetry={() => refetch()}
      />
    </section>
  )
}
