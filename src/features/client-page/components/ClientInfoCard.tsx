import type { ReactElement } from 'react'
import { useState } from 'react'
import { CalendarDays, Flame, MessageCircle, Tag } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { Client } from '@/data/types'
import { getCheckInStreak } from '@/features/check-ins/checkInStats'
import { useCheckIns } from '@/features/check-ins/hooks/useCheckIns'
import { useActionToastStore } from '@/stores/actionToastStore'
import { formatDate } from '@/lib/utils'
import { EditClientTagsDialog } from '@/features/clients/components/EditClientTagsDialog'

interface ClientInfoCardProps {
  client: Client
}

interface StreakValueProps {
  isPending: boolean
  isError: boolean
  streak: number
  onRetry: () => void
}

function StreakValue({ isPending, isError, streak, onRetry }: StreakValueProps): ReactElement {
  if (isPending) {
    return <Skeleton className="h-4 w-16" />
  }
  if (isError) {
    return (
      <span className="flex flex-wrap items-center gap-2 text-sm">
        Couldn&apos;t load streak.
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </span>
    )
  }
  return <>{`${streak} ${streak === 1 ? 'day' : 'days'}`}</>
}

export function ClientInfoCard({ client }: ClientInfoCardProps): ReactElement {
  const { data: checkIns, isPending, isError, refetch } = useCheckIns(client.id)
  const push = useActionToastStore((s) => s.push)
  const streak = checkIns ? getCheckInStreak(checkIns) : 0
  const [tagOpen, setTagOpen] = useState(false)

  return (
    <>
      <div className="bg-card flex flex-col gap-4 rounded-md border p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="grid gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-xl font-semibold">{client.name}</h2>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setTagOpen(true)}
                aria-label={`Edit tags for ${client.name}`}
                title="Edit tags"
              >
                <Tag className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
              </Button>
            </div>
            {client.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {client.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-xs">No tags yet.</p>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => push(`Messaging ${client.name} is coming in Release 2`)}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            Message
          </Button>
        </div>

        <dl className="flex flex-wrap gap-x-10 gap-y-3">
          <div>
            <dt className="text-muted-foreground flex items-center gap-1 text-xs tracking-wide uppercase">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
              Start date
            </dt>
            <dd className="mt-1 font-medium">{formatDate(client.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground flex items-center gap-1 text-xs tracking-wide uppercase">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
              Check-in streak
            </dt>
            <dd className="mt-1 font-medium">
              <StreakValue
                isPending={isPending}
                isError={isError}
                streak={streak}
                onRetry={() => refetch()}
              />
            </dd>
          </div>
        </dl>
      </div>
      <EditClientTagsDialog client={client} open={tagOpen} onClose={() => setTagOpen(false)} />
    </>
  )
}
