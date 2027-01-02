import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { LoaderCircle, Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageContainer } from '@/components/layout/PageContainer'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { SegmentedControl } from '@/components/ui/segmented'
import { ArchiveClientDialog } from '@/features/clients/components/ArchiveClientDialog'
import { ClientPagination } from '@/features/clients/components/ClientPagination'
import { ClientTable } from '@/features/clients/components/ClientTable'
import { EditClientTagsDialog } from '@/features/clients/components/EditClientTagsDialog'
import { NewClientDialog } from '@/features/clients/components/NewClientDialog'
import { ReactivateClientDialog } from '@/features/clients/components/ReactivateClientDialog'
import { useAllTags } from '@/features/clients/hooks/useAllTags'
import { useClients, usePrefetchClients } from '@/features/clients/hooks/useClients'
import { useCoach } from '@/hooks/useCoach'
import type { Client } from '@/data/types'
import type { ClientSort, ClientStatus } from '@/lib/queryKeys'
import { FilterChipGroup } from '@/components/shared/FilterChipGroup'
import { clientTagLabel } from '@/lib/presetLabels'

const PAGE_SIZE = 10
const STATUS_VALUES: ClientStatus[] = ['active', 'archived', 'all']

function ClientsPage() {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [status, setStatus] = useState<ClientStatus>('active')
  const [page, setPage] = useState(1)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [sort, setSort] = useState<ClientSort | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<Client | null>(null)
  const [reactivateTarget, setReactivateTarget] = useState<Client | null>(null)
  const [tagTarget, setTagTarget] = useState<Client | null>(null)

  const { data: coach } = useCoach()
  const { data: allTags } = useAllTags(coach?.id ?? '')
  const availableTags = allTags ?? []

  const { data, isPending, isError, isFetching, refetch } = useClients({
    query: debouncedQuery,
    status,
    tags: selectedTags,
    sort,
    page,
    pageSize: PAGE_SIZE,
  })
  const prefetchClients = usePrefetchClients()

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
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    )
    setPage(1)
  }

  function handleSortChange(next: ClientSort | null) {
    setSort(next)
    setPage(1)
  }

  function handlePrefetchPage(nextPage: number) {
    if (nextPage === currentPage) return
    prefetchClients({
      query: debouncedQuery,
      status,
      tags: selectedTags,
      sort,
      page: nextPage,
      pageSize: PAGE_SIZE,
    })
  }

  const clients = data?.clients ?? []
  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = page > totalPages ? totalPages : page

  if (!isPending && page > totalPages) {
    setPage(totalPages)
  }

  const statusOptions = STATUS_VALUES.map((value) => ({
    value,
    label: t(`clients:page.status.${value}`),
  }))

  return (
    <PageContainer
      title="clients"
      description={t('clients:page.description')}
      actions={<NewClientDialog />}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search
            className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2"
            aria-hidden="true"
            strokeWidth={1.5}
          />
          <Input
            id="client-search"
            name="query"
            type="search"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder={t('clients:page.searchPlaceholder')}
            aria-label={t('clients:page.searchAria')}
            className="ps-9 pe-8"
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground absolute end-1 top-1/2 h-7 w-7 -translate-y-1/2"
              onClick={() => handleQueryChange('')}
              aria-label={t('clients:page.clearSearch')}
            >
              <X className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            </Button>
          )}
        </div>
        <SegmentedControl
          value={status}
          onChange={handleStatusChange}
          options={statusOptions}
          label={t('clients:page.statusFilterLabel')}
          className="w-1/2"
        />
      </div>

      <div aria-busy={isFetching}>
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
          onEditTags={setTagTarget}
        />
      </div>

      {isFetching && !isPending ? (
        <p role="status" className="text-muted-foreground mt-2 flex items-center gap-2 text-sm">
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          {t('clients:page.loading')}
        </p>
      ) : null}

      {availableTags.length > 0 && (
        <FilterChipGroup
          label={t('clients:page.tagsLabel')}
          options={availableTags.map((tag) => ({ value: tag, label: clientTagLabel(t, tag) }))}
          selected={selectedTags}
          onToggle={handleTagToggle}
        />
      )}

      <ClientPagination
        page={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
        onPrefetchPage={handlePrefetchPage}
      />

      <ArchiveClientDialog client={archiveTarget} onClose={() => setArchiveTarget(null)} />
      <ReactivateClientDialog client={reactivateTarget} onClose={() => setReactivateTarget(null)} />
      <EditClientTagsDialog
        client={tagTarget}
        open={tagTarget !== null}
        onClose={() => setTagTarget(null)}
      />
    </PageContainer>
  )
}

export const Route = createFileRoute('/clients/')({
  component: ClientsPage,
})
