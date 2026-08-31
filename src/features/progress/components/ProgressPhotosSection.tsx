import type { ReactElement } from 'react'
import { useState } from 'react'
import { Eye, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import type { ProgressPhoto } from '@/data/types'
import { useProgressPhotos } from '@/features/progress/hooks/useProgressPhotos'
import { formatDate } from '@/lib/utils'

interface ProgressPhotosSectionProps {
  clientId: string
  onAdd: () => void
  onEdit: (photo: ProgressPhoto) => void
}

export function ProgressPhotosSection({
  clientId,
  onAdd,
  onEdit,
}: ProgressPhotosSectionProps): ReactElement {
  const { data: photos, isPending } = useProgressPhotos(clientId)
  const [previewPhoto, setPreviewPhoto] = useState<ProgressPhoto | null>(null)

  return (
    <>
      <section aria-labelledby="progress-photos-heading">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="progress-photos-heading" className="font-heading text-lg font-semibold">
            Progress photos
          </h2>
          <Button type="button" size="sm" variant="outline" onClick={onAdd}>
            Add photo
          </Button>
        </div>
        {isPending ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        ) : photos && photos.length > 0 ? (
          <Carousel opts={{ align: 'start' }} className="w-full px-10">
            <CarouselContent className="-ml-4">
              {photos.map((photo) => (
                <CarouselItem key={photo.id} className="basis-full pl-4 sm:basis-1/2 lg:basis-1/3">
                  <figure className="bg-card overflow-hidden rounded-md border">
                    <div className="group bg-surface relative aspect-square overflow-hidden">
                      <img
                        src={photo.imageUrl}
                        alt={`Progress photo from ${formatDate(photo.date)}`}
                        className="h-full w-full object-cover transition-all duration-200 group-hover:blur-[2px] group-hover:brightness-90"
                      />
                      <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/30 opacity-0 backdrop-blur-[1px] transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          className="bg-white/90 text-black hover:bg-white"
                          onClick={() => setPreviewPhoto(photo)}
                          aria-label={`Preview photo from ${formatDate(photo.date)}`}
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
                          Preview
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => onEdit(photo)}
                          aria-label={`Edit photo from ${formatDate(photo.date)}`}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
                          Edit
                        </Button>
                      </div>
                    </div>
                    <figcaption className="text-muted-foreground flex flex-col gap-1 px-2 py-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span>{formatDate(photo.date)}</span>
                        {photo.notes && (
                          <span className="flex items-center gap-1 text-[11px]">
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
                            <span className="text-muted-foreground ml-1 text-[11px]">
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
        ) : (
          <p className="text-muted-foreground text-sm">No progress photos yet.</p>
        )}
      </section>

      <Dialog open={previewPhoto !== null} onOpenChange={(open) => !open && setPreviewPhoto(null)}>
        <DialogContent className="max-w-[95vw] sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {previewPhoto ? `Progress photo — ${formatDate(previewPhoto.date)}` : 'Preview'}
            </DialogTitle>
          </DialogHeader>
          {previewPhoto && (
            <div className="grid gap-3">
              <img
                src={previewPhoto.imageUrl}
                alt={`Progress photo from ${formatDate(previewPhoto.date)}`}
                className="max-h-[85vh] w-full rounded-md object-contain"
              />
              {previewPhoto.notes && <p className="text-sm">{previewPhoto.notes}</p>}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setPreviewPhoto(null)}>
                  Close
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    if (previewPhoto) {
                      const current = previewPhoto
                      setPreviewPhoto(null)
                      onEdit(current)
                    }
                  }}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
                  Edit
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
