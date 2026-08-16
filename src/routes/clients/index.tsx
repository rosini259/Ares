import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ArchiveClientDialog } from '@/features/clients/components/ArchiveClientDialog'
import { ClientPagination } from '@/features/clients/components/ClientPagination'
import { ClientTable } from '@/features/clients/components/ClientTable'
import { NewClientDialog } from '@/features/clients/components/NewClientDialog'
import { ReactivateClientDialog } from '@/features/clients/components/ReactivateClientDialog'
import { useAllTags } from '@/features/clients/hooks/useAllTags'
import { useClients } from '@/features/clients/hooks/useClients'
import { useCoach } from '@/features/settings/hooks/useCoach'
import type { Client } from '@/data/types'
import type { ClientSort, ClientStatus } from '@/lib/queryKeys'
import { useTagStore } from '@/stores/tagStore'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10

const STATUS_OPTIONS: { value: ClientStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
  { value: 'all', label: 'All' },
]

function ClientsPage() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [status, setStatus] = useState<ClientStatus>('active')
  const [page, setPage] = useState(1)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [sort, setSort] = useState<ClientSort | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<Client | null>(null)
  const [reactivateTarget, setReactivateTarget] = useState<Client | null>(null)

  const { data: coach } = useCoach()
  const { data: allTags } = useAllTags(coach?.id ?? '')
  const customTags = useTagStore((s) => s.customTags)
  const availableTags = Array.from(new Set([...(allTags ?? []), ...customTags]))

  const { data, isPending, isError, refetch } = useClients({
    query: debouncedQuery,
    status,
    tags: selectedTags,
    sort,
    page,
    pageSize: PAGE_SIZE,
  })

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 250)
    return () => clearTimeout(timer)
  }, [query])

  function handleQueryChange(next: string) {
    setQuery(next)
    setPage(1)
  }

  function handleStatusChange(next: ClientStatus) {
    setStatus(next)
    setPage(1)
  }

  function handleTagToggle(tag: string) {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
    setPage(1)
  }

  function handleSortChange(next: ClientSort | null) {
    setSort(next)
    setPage(1)
  }

  const clients = data?.clients ?? []
  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <PageContainer
      title="clients"
      description="Create, view, search, tag, and archive your clients."
      actions={<NewClientDialog />}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
            aria-hidden="true"
            strokeWidth={1.5}
          />
          <Input
            id="client-search"
            name="query"
            type="search"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Search clients"
            aria-label="Search clients"
            className="pr-8 pl-9"
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1 h-7 w-7 -translate-y-1/2"
              onClick={() => handleQueryChange('')}
              aria-label="Clear search"
            >
              <X className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            </Button>
          )}
        </div>
        <div
          role="group"
          aria-label="Filter clients by status"
          className="inline-flex rounded-md border"
        >
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={status === option.value}
              onClick={() => handleStatusChange(option.value)}
              className={cn(
                'focus-ring px-3 py-1.5 text-sm font-medium transition-colors duration-150',
                status === option.value
                  ? 'bg-accent text-accent-foreground'
                  : 'bg-background text-muted-foreground hover:bg-muted',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <ClientTable
        clients={clients}
        isPending={isPending}
        isError={isError}
        hasFilters={debouncedQuery.length > 0 || status !== 'active' || selectedTags.length > 0}
        sort={sort}
        onSortChange={handleSortChange}
        onRetry={() => refetch()}
        onArchive={(client) => setArchiveTarget(client)}
        onReactivate={setReactivateTarget}
      />

      {availableTags.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground text-sm font-medium">Tags</span>
          {availableTags.map((tag) => {
            const selected = selectedTags.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={selected}
                onClick={() => handleTagToggle(tag)}
                className={cn(
                  'focus-ring rounded-sm px-2 py-1 text-xs font-medium transition-colors duration-150',
                  selected
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-background text-muted-foreground hover:bg-muted border',
                )}
              >
                {tag}
              </button>
            )
          })}
        </div>
      )}

      <ClientPagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <ArchiveClientDialog client={archiveTarget} onClose={() => setArchiveTarget(null)} />
      <ReactivateClientDialog client={reactivateTarget} onClose={() => setReactivateTarget(null)} />
    </PageContainer>
  )
}

export const Route = createFileRoute('/clients/')({
  component: ClientsPage,
})
