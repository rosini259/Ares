import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Pagination, PaginationContent, PaginationItem } from '@/components/ui/pagination'
import { toLocalizedDigits } from '@/i18n/format'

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
}: ClientPaginationProps) {
  const { t } = useTranslation()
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
            aria-label={t('clients:pagination.previousAria')}
          >
            <ChevronLeft className="rtl:rotate-180" aria-hidden="true" />
            {t('clients:pagination.previous')}
          </Button>
        </PaginationItem>
        <PaginationItem>
          <span className="text-muted-foreground px-2 text-sm">
            {t('clients:pagination.pageInfo', {
              page: toLocalizedDigits(String(page)),
              total: toLocalizedDigits(String(totalPages)),
            })}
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
            aria-label={t('clients:pagination.nextAria')}
          >
            {t('clients:pagination.next')}
            <ChevronRight className="rtl:rotate-180" aria-hidden="true" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
