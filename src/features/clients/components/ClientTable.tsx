import { useTranslation } from 'react-i18next'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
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
}: ClientTableProps) {
  const { t } = useTranslation()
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
    return <QueryErrorState message={t('clients:page.loadError')} onRetry={onRetry} />
  }

  if (clients.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        {hasFilters ? t('clients:page.emptyFiltered') : t('clients:page.empty')}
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
