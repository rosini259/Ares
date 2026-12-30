import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { BodyMeasurement } from '@/data/types'
import {
  bodyMeasurementFormSchema,
  type BodyMeasurementFormInput,
  type BodyMeasurementFormValues,
} from '@/lib/validation/progress'
import { toDateInputValue } from '@/lib/utils'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useAddBodyMeasurement } from '@/features/progress/hooks/useAddBodyMeasurement'
import { useDeleteBodyMeasurement } from '@/features/progress/hooks/useDeleteBodyMeasurement'
import { useUpdateBodyMeasurement } from '@/features/progress/hooks/useUpdateBodyMeasurement'
import { DialogFormActions } from '@/components/shared/DialogFormActions'
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog'
import { MeasurementDetailsFields } from './MeasurementDetailsFields'
import { MeasurementFields } from './MeasurementFields'

interface AddBodyMeasurementDialogProps {
  clientId: string
  open: boolean
  onClose: () => void
  measurement?: BodyMeasurement | null
}

const EMPTY_VALUES: BodyMeasurementFormInput = {
  date: '',
  waist: '',
  chest: '',
  hips: '',
  arms: '',
  thighs: '',
  notes: '',
  noteVisibleToClient: false,
}

function buildMeasurementValues(measurement: BodyMeasurement | null): BodyMeasurementFormInput {
  if (!measurement) {
    return EMPTY_VALUES
  }
  return {
    date: toDateInputValue(measurement.date),
    waist: measurement.waist ?? '',
    chest: measurement.chest ?? '',
    hips: measurement.hips ?? '',
    arms: measurement.arms ?? '',
    thighs: measurement.thighs ?? '',
    notes: measurement.notes ?? '',
    noteVisibleToClient: measurement.noteVisibleToClient ?? false,
  }
}

export function AddBodyMeasurementDialog({
  clientId,
  open,
  onClose,
  measurement,
}: AddBodyMeasurementDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="dialog-scroll-body">
        {open && (
          <AddBodyMeasurementForm
            key={measurement?.id ?? 'new'}
            clientId={clientId}
            measurement={measurement ?? null}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

interface AddBodyMeasurementFormProps {
  clientId: string
  measurement: BodyMeasurement | null
  onClose: () => void
}

function AddBodyMeasurementForm({ clientId, measurement, onClose }: AddBodyMeasurementFormProps) {
  const addMeasurement = useAddBodyMeasurement()
  const updateMeasurement = useUpdateBodyMeasurement()
  const deleteMeasurement = useDeleteBodyMeasurement()
  const push = useActionToastStore((s) => s.push)
  const isEditing = Boolean(measurement)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<BodyMeasurementFormInput, unknown, BodyMeasurementFormValues>({
    resolver: zodResolver(bodyMeasurementFormSchema),
    defaultValues: buildMeasurementValues(measurement),
  })

  function onSubmit(values: BodyMeasurementFormValues): void {
    const payload: Omit<BodyMeasurement, 'id' | 'clientId'> = {
      date: `${values.date}T00:00:00.000Z`,
      waist: values.waist,
      chest: values.chest,
      hips: values.hips,
      arms: values.arms,
      thighs: values.thighs,
      notes: values.notes,
      noteVisibleToClient: values.noteVisibleToClient,
    }
    if (isEditing && measurement) {
      updateMeasurement.mutate(
        { id: measurement.id, clientId, data: payload },
        {
          onSuccess: (result) => {
            if (!result.success) return
            push('Measurement updated')
            onClose()
          },
        },
      )
      return
    }
    addMeasurement.mutate(
      { clientId, data: payload },
      {
        onSuccess: () => {
          push('Measurement added')
          onClose()
        },
      },
    )
  }

  function handleDelete(): void {
    if (!measurement) return
    deleteMeasurement.mutate(
      { id: measurement.id, clientId },
      {
        onSuccess: (result) => {
          if (!result.success) return
          push('Measurement deleted')
          setConfirmDeleteOpen(false)
          onClose()
        },
      },
    )
  }

  const isPending =
    addMeasurement.isPending || updateMeasurement.isPending || deleteMeasurement.isPending
  const isError = addMeasurement.isError || updateMeasurement.isError || deleteMeasurement.isError

  return (
    <>
      <DialogHeader>
        <DialogTitle>{isEditing ? 'Edit measurement' : 'Add measurement'}</DialogTitle>
        <DialogDescription>
          {isEditing
            ? 'Correct the measurements for this date. Date is YYYY-MM-DD.'
            : 'Record body measurements for this client. Date is YYYY-MM-DD.'}
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <MeasurementDetailsFields register={register} control={control} errors={errors} />
        <MeasurementFields register={register} errors={errors} />
        {isError && (
          <p role="alert" className="text-destructive-text text-sm">
            Something went wrong saving the measurement. Please try again.
          </p>
        )}
        <DialogFormActions
          isPending={isPending}
          submitLabel={isEditing ? 'Save changes' : 'Add measurement'}
          onCancel={onClose}
          onDelete={isEditing ? () => setConfirmDeleteOpen(true) : undefined}
        />
      </form>

      <ConfirmDeleteDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="Delete measurement?"
        description={`This will permanently delete the measurement from ${
          measurement ? toDateInputValue(measurement.date) : ''
        }. This cannot be undone.`}
        onConfirm={handleDelete}
      />
    </>
  )
}
