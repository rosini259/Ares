import { useRef, useState } from 'react'
import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { MAX_IMAGE_FILE_BYTES, readFileAsDataUrl } from '@/lib/imageFile'

interface CoachPhotoFieldProps {
  coachName: string
  photoUrl: string
  onChange: (photoUrl: string) => void
}

export function CoachPhotoField({ coachName, photoUrl, onChange }: CoachPhotoFieldProps) {
  const { t } = useTranslation()
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  async function handleFile(file: File | undefined): Promise<void> {
    setFileError(null)
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setFileError(t('settings:profile.photo.invalidType'))
      return
    }
    if (file.size > MAX_IMAGE_FILE_BYTES) {
      setFileError(t('settings:profile.photo.tooLarge'))
      return
    }
    try {
      onChange(await readFileAsDataUrl(file))
    } catch {
      setFileError(t('settings:profile.photo.readError'))
    }
  }

  function handleDelete(): void {
    setFileError(null)
    setPreviewOpen(false)
    onChange('')
  }

  return (
    <div className="flex flex-wrap items-start gap-4">
      {photoUrl ? (
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          aria-label={t('settings:profile.photo.viewAria', { name: coachName })}
          aria-haspopup="dialog"
          className="focus-ring bg-muted grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border"
        >
          <img src={photoUrl} alt={coachName} className="h-full w-full object-cover" />
        </button>
      ) : (
        <div className="bg-muted grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border">
          <UserRound
            className="text-muted-foreground h-8 w-8"
            aria-hidden="true"
            strokeWidth={1.5}
          />
        </div>
      )}
      <div className="grid gap-2">
        <div className="grid gap-1.5">
          <input
            ref={inputRef}
            id="coach-photo"
            type="file"
            accept="image/*"
            className="hidden"
            aria-label={t('settings:profile.photo.fileLabel')}
            aria-describedby={fileError ? 'coach-photo-hint coach-photo-error' : 'coach-photo-hint'}
            aria-invalid={fileError ? true : undefined}
            onChange={async (event) => {
              const file = event.target.files?.[0]
              await handleFile(file)
              event.target.value = ''
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            aria-describedby={fileError ? 'coach-photo-hint coach-photo-error' : 'coach-photo-hint'}
            onClick={() => inputRef.current?.click()}
          >
            {photoUrl ? t('settings:profile.photo.change') : t('settings:profile.photo.add')}
          </Button>
          <p id="coach-photo-hint" className="text-muted-foreground text-xs">
            {t('settings:profile.photo.hint')}
          </p>
          {fileError ? (
            <p id="coach-photo-error" role="alert" className="text-destructive-text text-xs">
              {fileError}
            </p>
          ) : null}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          disabled={!photoUrl}
          onClick={handleDelete}
        >
          {t('settings:profile.photo.delete')}
        </Button>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-lightbox sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{t('settings:profile.photo.dialogTitle')}</DialogTitle>
            <DialogDescription className="sr-only">
              {t('settings:profile.photo.dialogDescription')}
            </DialogDescription>
          </DialogHeader>
          {photoUrl ? (
            <div className="grid gap-3">
              <img src={photoUrl} alt={coachName} className="lightbox-image" />
              <div className="flex justify-end">
                <Button type="button" variant="outline" onClick={() => setPreviewOpen(false)}>
                  {t('settings:profile.photo.close')}
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
