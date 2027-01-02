import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { Client } from '@/data/types'
import { formatDate, formatElapsed } from '@/lib/utils'
import { useClientPackage } from '../hooks/useClientPackage'
import { RenewPackageDialog } from './RenewPackageDialog'

interface ClientPackageCardProps {
  client: Client
}

export function ClientPackageCard({ client }: ClientPackageCardProps) {
  const { t } = useTranslation()
  const { data: pkg, isPending, isError, refetch } = useClientPackage(client.id)
  const [renewOpen, setRenewOpen] = useState(false)

  if (isPending) {
    return <Skeleton className="h-24 w-full" />
  }

  if (isError) {
    return (
      <QueryErrorState message={t('subscriptions:package.loadError')} onRetry={() => refetch()} />
    )
  }

  if (!pkg) {
    return (
      <div className="bg-card rounded-md border p-4">
        <p className="text-muted-foreground text-sm">{t('subscriptions:package.empty')}</p>
      </div>
    )
  }

  const isExpired = new Date(pkg.expiryDate).getTime() <= Date.now() || !pkg.isActive
  const elapsed = formatElapsed(pkg.expiryDate)
  const heading = pkg.subscriptionOfferTitle
    ? t('subscriptions:package.headingWithOffer', { title: pkg.subscriptionOfferTitle })
    : t('subscriptions:package.heading')

  return (
    <>
      <div className="bg-card flex flex-col gap-3 rounded-md border p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <p className="text-muted-foreground flex items-center gap-1 text-xs tracking-wide uppercase">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
              {heading}
            </p>
            <p className="text-sm font-medium">{formatDate(pkg.expiryDate)}</p>
            <p className="text-muted-foreground text-xs">
              {isExpired
                ? t('subscriptions:package.expired', { elapsed })
                : t('subscriptions:package.expires', { elapsed })}
            </p>
          </div>
          {isExpired ? (
            <Badge variant="destructive">{t('subscriptions:package.expiredBadge')}</Badge>
          ) : (
            <Badge className="bg-success/10 text-success border-success/20">
              {t('subscriptions:package.activeBadge')}
            </Badge>
          )}
        </div>
        {!client.isActive && isExpired ? (
          <p className="text-muted-foreground text-xs">{t('subscriptions:package.archivedNote')}</p>
        ) : null}
        <div className="flex justify-end">
          <Button type="button" variant="outline" size="sm" onClick={() => setRenewOpen(true)}>
            {isExpired ? t('subscriptions:package.renew') : t('subscriptions:package.extend')}
          </Button>
        </div>
      </div>
      <RenewPackageDialog
        clientId={client.id}
        clientName={client.name}
        open={renewOpen}
        onClose={() => setRenewOpen(false)}
      />
    </>
  )
}
