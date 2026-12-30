import { Eye, Pencil } from 'lucide-react'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Button } from '@/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { Skeleton } from '@/components/ui/skeleton'
import type { ProgressPhoto } from '@/data/types'
import { formatDateOnly } from '@/lib/utils'

const CAROUSEL_OPTIONS = { align: 'start' } as const

interface ProgressPhotosContentProps {
  photos: ProgressPhoto[] | undefined
  isPending: boolean
  isError: boolean
  onRetry: () => void
  onPreview: (photo: ProgressPhoto) => void
  onEdit: (photo: ProgressPhoto) => void
}

export function ProgressPhotosContent({
  photos,
  isPending,
  isError,
  onRetry,
  onPreview,
  onEdit,
}: ProgressPhotosContentProps) {
  if (isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    )
  }
  if (isError) {
    return (
      <QueryErrorState
        message="Couldn't load progress photos. Please try again."
        onRetry={onRetry}
      />
    )
  }
  if (!photos || photos.length === 0) {
    return <p className="text-muted-foreground text-sm">No progress photos yet.</p>
  }
  return (
    <Carousel opts={CAROUSEL_OPTIONS} className="w-full px-10">
      <CarouselContent className="-ml-4">
        {photos.map((photo) => (
          <CarouselItem key={photo.id} className="basis-full pl-4 sm:basis-1/2 lg:basis-1/3">
            <figure className="bg-card overflow-hidden rounded-md border">
              <div className="group bg-surface relative aspect-square overflow-hidden">
                <img
                  src={photo.imageUrl}
                  alt={`Progress on ${formatDateOnly(photo.date)}`}
                  className="photo-tile"
                />
                <div className="photo-overlay">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="bg-white/90 text-black hover:bg-white"
                    onClick={() => onPreview(photo)}
                    aria-label={`Preview photo from ${formatDateOnly(photo.date)}`}
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
                    Preview
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onEdit(photo)}
                    aria-label={`Edit photo from ${formatDateOnly(photo.date)}`}
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
                    Edit
                  </Button>
                </div>
              </div>
              <figcaption className="text-muted-foreground flex flex-col gap-1 px-2 py-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span>{formatDateOnly(photo.date)}</span>
                  {photo.notes && (
                    <span className="flex items-center gap-1 text-xs">
                      {photo.noteVisibleToClient ? (
                        <Eye className="h-3 w-3" aria-hidden="true" strokeWidth={1.5} />
                      ) : (
                        <span className="opacity-60">private</span>
                      )}
                    </span>
                  )}
                </div>
                {photo.notes && (
                  <span className="text-foreground line-clamp-2 text-xs">
                    {photo.notes}
                    {photo.noteVisibleToClient ? (
                      <span className="text-muted-foreground ml-1 text-xs">
                        (visible to client)
                      </span>
                    ) : null}
                  </span>
                )}
              </figcaption>
            </figure>
          </CarouselItem>
        ))}
      </CarouselContent>
      {photos.length > 1 && (
        <>
          <CarouselPrevious className="left-1 hidden sm:flex" />
          <CarouselNext className="right-1 hidden sm:flex" />
        </>
      )}
    </Carousel>
  )
}
