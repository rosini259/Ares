import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { ImageIcon, Loader2, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { ProgressPhoto } from '@/data/types'
import {
  progressPhotoFormSchema,
  type ProgressPhotoFormInput,
  type ProgressPhotoFormValues,
} from '@/lib/validation/progress'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useAddProgressPhoto } from '@/features/progress/hooks/useAddProgressPhoto'
import { useDeleteProgressPhoto } from '@/features/progress/hooks/useDeleteProgressPhoto'
import { useUpdateProgressPhoto } from '@/features/progress/hooks/useUpdateProgressPhoto'

interface AddProgressPhotoDialogProps {
  clientId: string
  open: boolean
  onClose: () => void
  photo?: ProgressPhoto | null
}

function toDateInputValue(iso: string): string {
  return iso.slice(0, 10)
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

export function AddProgressPhotoDialog({
  clientId,
  open,
  onClose,
  photo,
}: AddProgressPhotoDialogProps): ReactElement {
  const addPhoto = useAddProgressPhoto()
  const updatePhoto = useUpdateProgressPhoto()
  const deletePhoto = useDeleteProgressPhoto()
  const push = useActionToastStore((s) => s.push)
  const isEditing = Boolean(photo)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<ProgressPhotoFormInput, unknown, ProgressPhotoFormValues>({
    resolver: zodResolver(progressPhotoFormSchema),
    defaultValues: { imageUrl: '', date: '', notes: '', noteVisibleToClient: false },
  })

  const imageUrlValue = watch('imageUrl')

  useEffect(() => {
    if (open && photo) {
      reset({
        imageUrl: photo.imageUrl,
        date: toDateInputValue(photo.date),
        notes: photo.notes ?? '',
        noteVisibleToClient: photo.noteVisibleToClient ?? false,
      })
      setPreviewUrl(photo.imageUrl)
      setFileError(null)
    } else if (open && !photo) {
      reset({ imageUrl: '', date: '', notes: '', noteVisibleToClient: false })
      setPreviewUrl(null)
      setFileError(null)
    } else if (!open) {
      reset({ imageUrl: '', date: '', notes: '', noteVisibleToClient: false })
      setPreviewUrl(null)
      setFileError(null)
      setDragActive(false)
    }
  }, [open, photo, reset])

  useEffect(() => {
    if (imageUrlValue) {
      setPreviewUrl(imageUrlValue)
    }
  }, [imageUrlValue])

  async function handleFile(file: File): Promise<void> {
    setFileError(null)
    if (!file.type.startsWith('image/')) {
      setFileError('Please select an image file.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setFileError('Image must be smaller than 8MB.')
      return
    }
    try {
      const dataUrl = await readFileAsDataUrl(file)
      setPreviewUrl(dataUrl)
      setValue('imageUrl', dataUrl, { shouldValidate: true })
    } catch {
      setFileError('Failed to read image.')
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>): void {
    event.preventDefault()
    setDragActive(false)
    const file = event.dataTransfer.files[0]
    if (file) {
      void handleFile(file)
    }
  }

  function handleDragOver(event: React.DragEvent<HTMLDivElement>): void {
    event.preventDefault()
    setDragActive(true)
  }

  function handleDragLeave(event: React.DragEvent<HTMLDivElement>): void {
    event.preventDefault()
    setDragActive(false)
  }

  async function handleInputChange(event: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0]
    if (file) {
      await handleFile(file)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function onSubmit(values: ProgressPhotoFormValues): void {
    const isoDate = `${values.date}T00:00:00.000Z`
    if (isEditing && photo) {
      updatePhoto.mutate(
        {
          id: photo.id,
          clientId,
          imageUrl: values.imageUrl,
          date: isoDate,
          notes: values.notes,
          noteVisibleToClient: values.noteVisibleToClient,
        },
        {
          onSuccess: () => {
            push('Progress photo updated')
            onClose()
          },
        },
      )
      return
    }
    addPhoto.mutate(
      {
        clientId,
        imageUrl: values.imageUrl,
        date: isoDate,
        notes: values.notes,
        noteVisibleToClient: values.noteVisibleToClient,
      },
      {
        onSuccess: () => {
          push('Progress photo added')
          onClose()
        },
      },
    )
  }

  function handleDelete(): void {
    if (!photo) return
    deletePhoto.mutate(
      { id: photo.id, clientId },
      {
        onSuccess: () => {
          push('Progress photo deleted')
          setConfirmDeleteOpen(false)
          onClose()
        },
      },
    )
  }

  const isPending = addPhoto.isPending || updatePhoto.isPending || deletePhoto.isPending
  const isError = addPhoto.isError || updatePhoto.isError || deletePhoto.isError

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) {
            onClose()
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit progress photo' : 'Add progress photo'}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? 'Update the photo or its details. Date is YYYY-MM-DD.'
                : 'Upload a new progress photo for this client. Date is YYYY-MM-DD.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
            <div className="grid gap-1.5">
              <Label>Photo</Label>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    fileInputRef.current?.click()
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label="Upload progress photo, drag and drop or click to browse"
                className={`flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-6 text-center transition-colors ${dragActive ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50 hover:bg-muted/50'}`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleInputChange}
                  tabIndex={-1}
                  aria-hidden="true"
                />
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="max-h-48 w-auto rounded-md object-contain"
                  />
                ) : (
                  <>
                    <div className="bg-muted mb-2 grid h-10 w-10 place-items-center rounded-full">
                      {dragActive ? (
                        <Upload
                          className="text-accent h-5 w-5"
                          aria-hidden="true"
                          strokeWidth={1.5}
                        />
                      ) : (
                        <ImageIcon
                          className="text-muted-foreground h-5 w-5"
                          aria-hidden="true"
                          strokeWidth={1.5}
                        />
                      )}
                    </div>
                    <p className="text-sm font-medium">
                      Drag and drop a photo here, or click to browse
                    </p>
                    <p className="text-muted-foreground text-xs">PNG, JPG up to 8MB</p>
                  </>
                )}
                {previewUrl && (
                  <p className="text-muted-foreground mt-2 text-xs">Click or drop to replace</p>
                )}
              </div>
              <input type="hidden" {...register('imageUrl')} />
              {(errors.imageUrl || fileError) && (
                <p id="progress-photo-url-error" role="alert" className="text-destructive text-xs">
                  {fileError ?? errors.imageUrl?.message}
                </p>
              )}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="progress-photo-date">Date</Label>
              <Controller
                control={control}
                name="date"
                render={({ field }) => (
                  <DatePicker
                    id="progress-photo-date"
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    ariaInvalid={errors.date ? true : undefined}
                    ariaDescribedBy={errors.date ? 'progress-photo-date-error' : undefined}
                  />
                )}
              />
              {errors.date && (
                <p id="progress-photo-date-error" role="alert" className="text-destructive text-xs">
                  {errors.date.message}
                </p>
              )}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="progress-photo-notes">Notes (optional)</Label>
              <Textarea
                id="progress-photo-notes"
                placeholder="Front, side, etc."
                {...register('notes')}
              />
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border"
                  {...register('noteVisibleToClient')}
                />
                Share note with client
              </label>
            </div>
            {isError && (
              <p role="alert" className="text-destructive text-sm">
                Something went wrong saving the photo. Please try again.
              </p>
            )}
            <div className="flex justify-between gap-2">
              <div>
                {isEditing && (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setConfirmDeleteOpen(true)}
                    disabled={isPending}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
                    Delete
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                      strokeWidth={1.5}
                    />
                  )}
                  {isEditing ? 'Save changes' : 'Add photo'}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete photo?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the progress photo from{' '}
              {photo ? toDateInputValue(photo.date) : ''}. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
