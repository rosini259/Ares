import { useState } from 'react'
import { CalendarDays, Flame, MessageCircle, Tag } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { Client } from '@/data/types'
import { getCheckInStreak } from '@/features/check-ins/checkInStats'
import { useCheckIns } from '@/features/check-ins/hooks/useCheckIns'
import { useActionToastStore } from '@/stores/actionToastStore'
import { toLocalizedDigits } from '@/i18n/format'
import { formatDate } from '@/lib/utils'
import { EditClientTagsDialog } from '@/features/clients/components/EditClientTagsDialog'
import { clientTagLabel } from '@/lib/presetLabels'

interface ClientInfoCardProps {
  client: Client
}

interface StreakValueProps {
  isPending: boolean
  isError: boolean
  streak: number
  onRetry: () => void
}

function StreakValue({ isPending, isError, streak, onRetry }: StreakValueProps) {
  const { t } = useTranslation()
  if (isPending) {
    return <Skeleton className="h-4 w-16" />
  }
  if (isError) {
    return (
      <span className="flex flex-wrap items-center gap-2 text-sm">
        {t('clientPage:info.streakError')}
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          {t('common:tryAgain')}
        </Button>
      </span>
    )
  }
  return (
    <>
      {t('clientPage:info.streakDays', {
        count: streak,
        value: toLocalizedDigits(String(streak)),
      })}
    </>
  )
}

export function ClientInfoCard({ client }: ClientInfoCardProps) {
  const { t } = useTranslation()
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
                aria-label={t('clientPage:info.editTagsAria', { name: client.name })}
                title={t('clientPage:info.editTags')}
              >
                <Tag className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
              </Button>
            </div>
            {client.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {client.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {clientTagLabel(t, tag)}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-xs">{t('clientPage:info.noTags')}</p>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => push(t('clientPage:info.messagingComing', { name: client.name }))}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            {t('clientPage:info.message')}
          </Button>
        </div>

        <dl className="flex flex-wrap gap-x-10 gap-y-3">
          <div>
            <dt className="text-muted-foreground flex items-center gap-1 text-xs tracking-wide uppercase">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
              {t('clientPage:info.startDate')}
            </dt>
            <dd className="mt-1 font-medium">{formatDate(client.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground flex items-center gap-1 text-xs tracking-wide uppercase">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
              {t('clientPage:info.checkInStreak')}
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
