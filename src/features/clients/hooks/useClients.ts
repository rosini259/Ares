import { keepPreviousData, queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'
import { getClients } from '@/data/clients'
import type { Client } from '@/data/types'
import { clientKeys, type ClientSort, type ClientStatus } from '@/lib/queryKeys'
import { filterClientsByStatus, filterClientsByTags } from '../clientFilters'
import { sortClients } from '../clientSort'

const ALL_CLIENTS_PAGE_SIZE = Number.MAX_SAFE_INTEGER

export interface UseClientsArgs {
  query?: string
  status: ClientStatus
  tags?: string[]
  sort?: ClientSort | null
  page: number
  pageSize: number
}

interface ClientsPageResult {
  clients: Client[]
  total: number
}

function queryClientsPage({
  query,
  status,
  tags,
  sort,
  page,
  pageSize,
}: UseClientsArgs): ClientsPageResult {
  const { clients } = getClients(query, 1, ALL_CLIENTS_PAGE_SIZE)
  const filtered = filterClientsByTags(filterClientsByStatus(clients, status), tags)
  const ordered = sort ? sortClients(filtered, sort) : filtered
  const start = (page - 1) * pageSize
  return { clients: ordered.slice(start, start + pageSize), total: ordered.length }
}

function clientsQueryOptions(args: UseClientsArgs) {
  return queryOptions({
    queryKey: clientKeys.list({
      query: args.query,
      status: args.status,
      tags: args.tags,
      sort: args.sort,
      page: args.page,
      pageSize: args.pageSize,
    }),
    queryFn: () => Promise.resolve(queryClientsPage(args)),
  })
}

export function useClients(args: UseClientsArgs) {
  return useQuery({
    ...clientsQueryOptions(args),
    placeholderData: keepPreviousData,
  })
}

export function usePrefetchClients(): (args: UseClientsArgs) => void {
  const queryClient = useQueryClient()
  return (args: UseClientsArgs): void => {
    void queryClient.prefetchQuery(clientsQueryOptions(args))
  }
}
