import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { ProgressPhoto } from '@/data/types'
import { useProgressPhotos } from '@/features/progress/hooks/useProgressPhotos'
import { formatDisplayDateOnly } from '@/lib/utils'
import { ProgressPhotosContent } from './ProgressPhotosContent'

interface ProgressPhotosSectionProps {
  clientId: string
  onAdd: () => void
  onEdit: (photo: ProgressPhoto) => void
}

export function ProgressPhotosSection({ clientId, onAdd, onEdit }: ProgressPhotosSectionProps) {
  const { t } = useTranslation()
  const { data: photos, isPending, isError, refetch } = useProgressPhotos(clientId)
  const [previewPhoto, setPreviewPhoto] = useState<ProgressPhoto | null>(null)

  return (
    <>
      <section aria-labelledby="progress-photos-heading">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="progress-photos-heading" className="font-heading text-lg font-semibold">
            {t('progress:photos.heading')}
          </h2>
          <Button type="button" size="sm" variant="outline" onClick={onAdd}>
            {t('progress:photos.add')}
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
              {previewPhoto
                ? t('progress:photos.dialogTitle', {
                    date: formatDisplayDateOnly(previewPhoto.date),
                  })
                : t('progress:photos.fallbackTitle')}
            </DialogTitle>
          </DialogHeader>
          {previewPhoto && (
            <div className="grid gap-3">
              <img
                src={previewPhoto.imageUrl}
                alt={t('progress:photos.alt', {
                  date: formatDisplayDateOnly(previewPhoto.date),
                })}
                className="lightbox-image"
              />
              {previewPhoto.notes && <p className="text-sm">{previewPhoto.notes}</p>}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setPreviewPhoto(null)}>
                  {t('common:close')}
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
                  {t('progress:photos.edit')}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
