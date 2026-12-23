import type { ReactElement } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Pagination, PaginationContent, PaginationItem } from '@/components/ui/pagination'

export interface ClientPaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  onPrefetchPage?: (page: number) => void
}

export function ClientPagination({
  page,
  totalPages,
  onPageChange,
  onPrefetchPage,
}: ClientPaginationProps): ReactElement {
  const canGoPrevious = page > 1
  const canGoNext = page < totalPages

  function prefetchPage(targetPage: number): void {
    if (targetPage < 1 || targetPage > totalPages) return
    onPrefetchPage?.(targetPage)
  }

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            onMouseEnter={() => prefetchPage(page - 1)}
            onFocus={() => prefetchPage(page - 1)}
            disabled={!canGoPrevious}
            aria-label="Previous page"
          >
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
        </PaginationItem>
        <PaginationItem>
          <span className="text-muted-foreground px-2 text-sm">
            Page {page} of {totalPages}
          </span>
        </PaginationItem>
        <PaginationItem>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            onMouseEnter={() => prefetchPage(page + 1)}
            onFocus={() => prefetchPage(page + 1)}
            disabled={!canGoNext}
            aria-label="Next page"
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
