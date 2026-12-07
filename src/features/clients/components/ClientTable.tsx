import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { Table, TableBody } from '@/components/ui/table'
import type { Client } from '@/data/types'
import type { ClientSort } from '@/lib/queryKeys'
import { ClientRow } from './ClientRow'
import { ClientRowSkeleton, ClientTableHead } from './ClientTableHead'

export interface ClientTableProps {
  clients: Client[]
  isPending: boolean
  isError: boolean
  hasFilters: boolean
  sort: ClientSort | null
  onSortChange: (sort: ClientSort | null) => void
  onRetry: () => void
  onArchive: (client: Client) => void
  onReactivate: (client: Client) => void
  onEditTags?: (client: Client) => void
}

export function ClientTable({
  clients,
  isPending,
  isError,
  hasFilters,
  sort,
  onSortChange,
  onRetry,
  onArchive,
  onReactivate,
  onEditTags,
}: ClientTableProps): ReactElement {
  if (isPending) {
    return (
      <Table>
        <ClientTableHead sort={sort} onSortChange={onSortChange} />
        <TableBody>
          <ClientRowSkeleton />
          <ClientRowSkeleton />
          <ClientRowSkeleton />
          <ClientRowSkeleton />
          <ClientRowSkeleton />
        </TableBody>
      </Table>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-md border p-6">
        <p className="text-sm">Couldn&apos;t load clients. Please try again.</p>
        <Button type="button" variant="outline" onClick={onRetry}>
          Try again
        </Button>
      </div>
    )
  }

  if (clients.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        {hasFilters ? 'No clients match your current filters.' : 'You have no clients yet.'}
      </p>
    )
  }

  return (
    <Table>
      <ClientTableHead sort={sort} onSortChange={onSortChange} />
      <TableBody>
        {clients.map((client) => (
          <ClientRow
            key={client.id}
            client={client}
            onArchive={onArchive}
            onReactivate={onReactivate}
            onEditTags={onEditTags}
          />
        ))}
      </TableBody>
    </Table>
  )
}
