export interface RetryableQuery {
  isError: boolean
  refetch: () => unknown
}

export function retryFailedQueries(...queries: RetryableQuery[]): void {
  for (const query of queries) {
    if (query.isError) {
      void query.refetch()
    }
  }
}
