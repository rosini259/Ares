import { useQuery } from '@tanstack/react-query'
import { getClients } from '@/data/clients'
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

export function useClients({ query, status, tags, sort, page, pageSize }: UseClientsArgs) {
  return useQuery({
    queryKey: clientKeys.list({ query, status, tags, sort, page, pageSize }),
    queryFn: () => {
      const { clients } = getClients(query, 1, ALL_CLIENTS_PAGE_SIZE)
      const filtered = filterClientsByTags(filterClientsByStatus(clients, status), tags)
      const ordered = sort ? sortClients(filtered, sort) : filtered
      const start = (page - 1) * pageSize
      return { clients: ordered.slice(start, start + pageSize), total: ordered.length }
    },
  })
}
