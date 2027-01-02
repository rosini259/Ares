import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'
import { TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { ClientSort, ClientSortField } from '@/lib/queryKeys'
import { nextClientSort } from '../clientSort'

interface SortableHeaderProps {
  field: ClientSortField
  label: string
  sort: ClientSort | null
  onSortChange: (sort: ClientSort | null) => void
}

function SortableHeader({ field, label, sort, onSortChange }: SortableHeaderProps) {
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

interface ClientTableHeadProps {
  sort: ClientSort | null
  onSortChange: (sort: ClientSort | null) => void
}

export function ClientTableHead({ sort, onSortChange }: ClientTableHeadProps) {
  const { t } = useTranslation()
  return (
    <TableHeader>
      <TableRow>
        <SortableHeader
          field="name"
          label={t('clients:table.name')}
          sort={sort}
          onSortChange={onSortChange}
        />
        <TableHead>{t('clients:table.contact')}</TableHead>
        <TableHead>{t('clients:table.tags')}</TableHead>
        <TableHead>{t('clients:table.status')}</TableHead>
        <SortableHeader
          field="createdAt"
          label={t('clients:table.created')}
          sort={sort}
          onSortChange={onSortChange}
        />
        <TableHead>
          <span className="sr-only">{t('clients:table.actions')}</span>
        </TableHead>
      </TableRow>
    </TableHeader>
  )
}

export function ClientRowSkeleton() {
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
