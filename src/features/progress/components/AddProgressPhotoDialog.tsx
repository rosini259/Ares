import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Loader2, Trash2 } from 'lucide-react'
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
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { ProgressPhoto } from '@/data/types'
import { progressPhotoFormSchema, type ProgressPhotoFormInput } from '@/lib/validation/progress'
import { toDateInputValue } from '@/lib/utils'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useAddProgressPhoto } from '@/features/progress/hooks/useAddProgressPhoto'
import { useDeleteProgressPhoto } from '@/features/progress/hooks/useDeleteProgressPhoto'
import { useUpdateProgressPhoto } from '@/features/progress/hooks/useUpdateProgressPhoto'
import { PhotoDropzone } from './PhotoDropzone'

interface AddProgressPhotoDialogProps {
  clientId: string
  open: boolean
  onClose: () => void
  photo?: ProgressPhoto | null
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
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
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
  } = useForm<ProgressPhotoFormInput>({
    resolver: zodResolver(progressPhotoFormSchema),
    defaultValues: { imageUrl: '', date: '', notes: '', noteVisibleToClient: false },
  })

  const imageUrlValue = watch('imageUrl')

  useEffect(() => {
    if (!open) {
      reset({ imageUrl: '', date: '', notes: '', noteVisibleToClient: false })
      setPreviewUrl(null)
      setFileError(null)
      return
    }
    if (photo) {
      reset({
        imageUrl: photo.imageUrl,
        date: toDateInputValue(photo.date),
        notes: photo.notes ?? '',
        noteVisibleToClient: photo.noteVisibleToClient ?? false,
      })
      setPreviewUrl(photo.imageUrl)
      return
    }
    reset({ imageUrl: '', date: '', notes: '', noteVisibleToClient: false })
    setPreviewUrl(null)
  }, [open, photo, reset])

  useEffect(() => {
    if (imageUrlValue) setPreviewUrl(imageUrlValue)
  }, [imageUrlValue])

  function onSubmit(values: ProgressPhotoFormInput): void {
    const isoDate = `${values.date}T00:00:00.000Z`
    const base = {
      imageUrl: values.imageUrl,
      date: isoDate,
      notes: values.notes,
      noteVisibleToClient: values.noteVisibleToClient,
    }
    if (isEditing && photo) {
      updatePhoto.mutate(
        { id: photo.id, clientId, ...base },
        {
          onSuccess: (result) => {
            if (!result.success) return
            push('Progress photo updated')
            onClose()
          },
        },
      )
      return
    }
    addPhoto.mutate(
      { clientId, ...base },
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
        onSuccess: (result) => {
          if (!result.success) return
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
      <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit progress photo' : 'Add progress photo'}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? 'Update the photo or its details. Date is YYYY-MM-DD.'
                : 'Upload a new progress photo. Date is YYYY-MM-DD.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
            <div className="grid gap-1.5">
              <Label>Photo</Label>
              <PhotoDropzone
                previewUrl={previewUrl}
                onFile={(dataUrl) => setValue('imageUrl', dataUrl, { shouldValidate: true })}
                onError={setFileError}
              />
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
              <Controller
                control={control}
                name="noteVisibleToClient"
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <Switch
                      id="progress-photo-note-visible"
                      checked={field.value ?? false}
                      onCheckedChange={field.onChange}
                    />
                    <Label htmlFor="progress-photo-note-visible" className="text-sm font-normal">
                      Share note with client
                    </Label>
                  </div>
                )}
              />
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
