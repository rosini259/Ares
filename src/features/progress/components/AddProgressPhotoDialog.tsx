import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { ProgressPhoto } from '@/data/types'
import { progressPhotoFormSchema, type ProgressPhotoFormInput } from '@/lib/validation/progress'
import { formatDisplayDateOnly, toDateInputValue } from '@/lib/utils'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useAddProgressPhoto } from '@/features/progress/hooks/useAddProgressPhoto'
import { useDeleteProgressPhoto } from '@/features/progress/hooks/useDeleteProgressPhoto'
import { useUpdateProgressPhoto } from '@/features/progress/hooks/useUpdateProgressPhoto'
import { DialogFormActions } from '@/components/shared/DialogFormActions'
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog'
import { ProgressPhotoFields } from './ProgressPhotoFields'

interface AddProgressPhotoDialogProps {
  clientId: string
  open: boolean
  onClose: () => void
  photo?: ProgressPhoto | null
}

function buildPhotoValues(photo: ProgressPhoto | null): ProgressPhotoFormInput {
  if (!photo) {
    return { imageUrl: '', date: '', notes: '', noteVisibleToClient: false }
  }
  return {
    imageUrl: photo.imageUrl,
    date: toDateInputValue(photo.date),
    notes: photo.notes ?? '',
    noteVisibleToClient: photo.noteVisibleToClient ?? false,
  }
}

export function AddProgressPhotoDialog({
  clientId,
  open,
  onClose,
  photo,
}: AddProgressPhotoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        {open && (
          <AddProgressPhotoForm
            key={photo?.id ?? 'new'}
            clientId={clientId}
            photo={photo ?? null}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

interface AddProgressPhotoFormProps {
  clientId: string
  photo: ProgressPhoto | null
  onClose: () => void
}

function AddProgressPhotoForm({ clientId, photo, onClose }: AddProgressPhotoFormProps) {
  const { t } = useTranslation()
  const addPhoto = useAddProgressPhoto()
  const updatePhoto = useUpdateProgressPhoto()
  const deletePhoto = useDeleteProgressPhoto()
  const push = useActionToastStore((s) => s.push)
  const isEditing = Boolean(photo)
  const [fileError, setFileError] = useState<string | null>(null)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<ProgressPhotoFormInput>({
    resolver: zodResolver(progressPhotoFormSchema),
    defaultValues: buildPhotoValues(photo),
  })

  const previewUrl = watch('imageUrl') || null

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
            push(t('progress:photoDialog.updatedToast'))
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
          push(t('progress:photoDialog.addedToast'))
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
          push(t('progress:photoDialog.deletedToast'))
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
      <DialogHeader>
        <DialogTitle>
          {isEditing ? t('progress:photoDialog.editTitle') : t('progress:photoDialog.addTitle')}
        </DialogTitle>
        <DialogDescription>
          {isEditing
            ? t('progress:photoDialog.editDescription')
            : t('progress:photoDialog.addDescription')}
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <ProgressPhotoFields
          register={register}
          control={control}
          errors={errors}
          previewUrl={previewUrl}
          fileError={fileError}
          onFile={(dataUrl) => setValue('imageUrl', dataUrl, { shouldValidate: true })}
          onFileError={setFileError}
        />
        {isError && (
          <p role="alert" className="text-destructive-text text-sm">
            {t('progress:photoDialog.saveError')}
          </p>
        )}
        <DialogFormActions
          isPending={isPending}
          submitLabel={
            isEditing ? t('progress:photoDialog.saveSubmit') : t('progress:photoDialog.addSubmit')
          }
          onCancel={onClose}
          onDelete={isEditing ? () => setConfirmDeleteOpen(true) : undefined}
        />
      </form>

      <ConfirmDeleteDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title={t('progress:photoDialog.deleteTitle')}
        description={t('progress:photoDialog.deleteConfirm', {
          date: photo ? formatDisplayDateOnly(photo.date) : '',
        })}
        onConfirm={handleDelete}
      />
    </>
  )
}
