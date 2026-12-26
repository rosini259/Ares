import type { ReactElement } from 'react'
import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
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

export function ClientPackageCard({ client }: ClientPackageCardProps): ReactElement {
  const { data: pkg, isPending, isError, refetch } = useClientPackage(client.id)
  const [renewOpen, setRenewOpen] = useState(false)

  if (isPending) {
    return <Skeleton className="h-24 w-full" />
  }

  if (isError) {
    return (
      <QueryErrorState
        message="Couldn't load this client's package. Please try again."
        onRetry={() => refetch()}
      />
    )
  }

  if (!pkg) {
    return (
      <div className="bg-card rounded-md border p-4">
        <p className="text-muted-foreground text-sm">No package found for this client.</p>
      </div>
    )
  }

  const isExpired = new Date(pkg.expiryDate).getTime() <= Date.now() || !pkg.isActive
  const elapsed = formatElapsed(pkg.expiryDate)
  const heading = pkg.subscriptionOfferTitle
    ? `Package expiry — ${pkg.subscriptionOfferTitle}`
    : 'Package expiry'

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
              {isExpired ? `Expired ${elapsed}` : `Expires ${elapsed}`}
            </p>
          </div>
          {isExpired ? (
            <Badge variant="destructive">Expired</Badge>
          ) : (
            <Badge className="bg-success/10 text-success border-success/20">Active</Badge>
          )}
        </div>
        {!client.isActive && isExpired ? (
          <p className="text-muted-foreground text-xs">
            Client is archived due to expired package. Renew to reactivate.
          </p>
        ) : null}
        <div className="flex justify-end">
          <Button type="button" variant="outline" size="sm" onClick={() => setRenewOpen(true)}>
            {isExpired ? 'Renew package' : 'Extend package'}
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
