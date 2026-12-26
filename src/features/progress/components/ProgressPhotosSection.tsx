import type { ReactElement } from 'react'
import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { ProgressPhoto } from '@/data/types'
import { useProgressPhotos } from '@/features/progress/hooks/useProgressPhotos'
import { formatDate } from '@/lib/utils'
import { ProgressPhotosContent } from './ProgressPhotosContent'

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
  const { data: photos, isPending, isError, refetch } = useProgressPhotos(clientId)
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
        <ProgressPhotosContent
          photos={photos}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          onPreview={setPreviewPhoto}
          onEdit={onEdit}
        />
      </section>

      <Dialog open={previewPhoto !== null} onOpenChange={(open) => !open && setPreviewPhoto(null)}>
        <DialogContent className="max-w-lightbox sm:max-w-4xl">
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
                className="lightbox-image"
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
