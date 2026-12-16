import type { ReactElement } from 'react'
import { useRef, useState } from 'react'
import { UserRound } from 'lucide-react'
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

export function CoachPhotoField({
  coachName,
  photoUrl,
  onChange,
}: CoachPhotoFieldProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  async function handleFile(file: File | undefined): Promise<void> {
    setFileError(null)
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setFileError('Please select an image file.')
      return
    }
    if (file.size > MAX_IMAGE_FILE_BYTES) {
      setFileError('Image must be smaller than 8MB.')
      return
    }
    try {
      onChange(await readFileAsDataUrl(file))
    } catch {
      setFileError('Failed to read image.')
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
          aria-label={`View ${coachName} profile photo`}
          aria-haspopup="dialog"
          className="focus-ring bg-muted grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border"
        >
          <img
            src={photoUrl}
            alt={`${coachName} profile photo`}
            className="h-full w-full object-cover"
          />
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
            aria-label="Profile photo file"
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
            {photoUrl ? 'Change photo' : 'Add photo'}
          </Button>
          <p id="coach-photo-hint" className="text-muted-foreground text-xs">
            PNG or JPG up to 8MB.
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
          Delete photo
        </Button>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-lightbox sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Profile photo</DialogTitle>
            <DialogDescription className="sr-only">
              Enlarged view of your profile photo.
            </DialogDescription>
          </DialogHeader>
          {photoUrl ? (
            <div className="grid gap-3">
              <img src={photoUrl} alt={`${coachName} profile photo`} className="lightbox-image" />
              <div className="flex justify-end">
                <Button type="button" variant="outline" onClick={() => setPreviewOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
