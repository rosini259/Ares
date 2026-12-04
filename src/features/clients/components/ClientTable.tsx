import type { ReactElement } from 'react'
import { Link } from '@tanstack/react-router'
import { Archive, ChevronDown, ChevronUp, ChevronsUpDown, RotateCcw, Tag } from 'lucide-react'
import type { Client } from '@/data/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ClientSort, ClientSortField } from '@/lib/queryKeys'
import { formatDate } from '@/lib/utils'
import { nextClientSort } from '../clientSort'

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

function SortableHeader({
  field,
  label,
  sort,
  onSortChange,
}: {
  field: ClientSortField
  label: string
  sort: ClientSort | null
  onSortChange: (sort: ClientSort | null) => void
}): ReactElement {
  const direction = sort?.field === field ? sort.direction : null
  const ariaSort = direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none'
  return (
    <TableHead aria-sort={ariaSort}>
      <button
        type="button"
        onClick={() => onSortChange(nextClientSort(field, sort))}
        className="focus-ring hover:text-muted-foreground flex items-center gap-1 rounded-sm font-medium transition-colors duration-150"
      >
        {label}
        {direction === 'asc' ? (
          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
        ) : direction === 'desc' ? (
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={1.5} />
        ) : (
          <ChevronsUpDown
            className="text-muted-foreground h-3.5 w-3.5"
            aria-hidden="true"
            strokeWidth={1.5}
          />
        )}
      </button>
    </TableHead>
  )
}

function ClientTableHead({
  sort,
  onSortChange,
}: {
  sort: ClientSort | null
  onSortChange: (sort: ClientSort | null) => void
}): ReactElement {
  return (
    <TableHeader>
      <TableRow>
        <SortableHeader field="name" label="Name" sort={sort} onSortChange={onSortChange} />
        <TableHead>Contact</TableHead>
        <TableHead>Tags</TableHead>
        <TableHead>Status</TableHead>
        <SortableHeader field="createdAt" label="Created" sort={sort} onSortChange={onSortChange} />
        <TableHead>
          <span className="sr-only">Actions</span>
        </TableHead>
      </TableRow>
    </TableHeader>
  )
}

function ClientRowSkeleton(): ReactElement {
  return (
    <TableRow>
      <TableCell>
        <Skeleton className="h-4 w-32" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-40" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-24" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-16" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-20" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-8 w-16" />
      </TableCell>
    </TableRow>
  )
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
          <TableRow key={client.id}>
            <TableCell>
              <Link
                to="/clients/$clientId"
                params={{ clientId: client.id }}
                className="text-accent focus-ring rounded-sm font-medium hover:underline"
              >
                {client.name}
              </Link>
            </TableCell>
            <TableCell className="text-muted-foreground">
              <span className="block">{client.phone}</span>
              <span className="block">{client.email}</span>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {client.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </TableCell>
            <TableCell>
              {client.isActive ? (
                <Badge className="bg-success/10 text-success">Active</Badge>
              ) : (
                <Badge variant="secondary" className="text-muted-foreground">
                  Archived
                </Badge>
              )}
            </TableCell>
            <TableCell className="text-muted-foreground">{formatDate(client.createdAt)}</TableCell>
            <TableCell>
              <div className="flex items-center justify-end gap-1">
                {onEditTags ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onEditTags(client)}
                    aria-label={`Edit tags for ${client.name}`}
                    title={`Edit tags for ${client.name}`}
                  >
                    <Tag className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
                  </Button>
                ) : null}
                {client.isActive ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onArchive(client)}
                    aria-label={`Archive ${client.name}`}
                    title={`Archive ${client.name}`}
                  >
                    <Archive className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onReactivate(client)}
                    aria-label={`Reactivate ${client.name}`}
                    title={`Reactivate ${client.name}`}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
                  </Button>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
