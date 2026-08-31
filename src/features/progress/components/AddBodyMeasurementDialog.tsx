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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { BodyMeasurement } from '@/data/types'
import {
  bodyMeasurementFormSchema,
  type BodyMeasurementFormInput,
  type BodyMeasurementFormValues,
} from '@/lib/validation/progress'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useAddBodyMeasurement } from '@/features/progress/hooks/useAddBodyMeasurement'
import { useDeleteBodyMeasurement } from '@/features/progress/hooks/useDeleteBodyMeasurement'
import { useUpdateBodyMeasurement } from '@/features/progress/hooks/useUpdateBodyMeasurement'

const MEASUREMENT_FIELDS = [
  { key: 'waist' as const, label: 'Waist (cm)', id: 'measurement-waist' },
  { key: 'chest' as const, label: 'Chest (cm)', id: 'measurement-chest' },
  { key: 'hips' as const, label: 'Hips (cm)', id: 'measurement-hips' },
  { key: 'arms' as const, label: 'Arms (cm)', id: 'measurement-arms' },
  { key: 'thighs' as const, label: 'Thighs (cm)', id: 'measurement-thighs' },
]

interface AddBodyMeasurementDialogProps {
  clientId: string
  open: boolean
  onClose: () => void
  measurement?: BodyMeasurement | null
}

function toDateInputValue(iso: string): string {
  return iso.slice(0, 10)
}

export function AddBodyMeasurementDialog({
  clientId,
  open,
  onClose,
  measurement,
}: AddBodyMeasurementDialogProps): ReactElement {
  const addMeasurement = useAddBodyMeasurement()
  const updateMeasurement = useUpdateBodyMeasurement()
  const deleteMeasurement = useDeleteBodyMeasurement()
  const push = useActionToastStore((s) => s.push)
  const isEditing = Boolean(measurement)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<BodyMeasurementFormInput, unknown, BodyMeasurementFormValues>({
    resolver: zodResolver(bodyMeasurementFormSchema),
    defaultValues: {
      date: '',
      waist: undefined,
      chest: undefined,
      hips: undefined,
      arms: undefined,
      thighs: undefined,
      notes: '',
      noteVisibleToClient: false,
    },
  })

  useEffect(() => {
    if (open && measurement) {
      reset({
        date: toDateInputValue(measurement.date),
        waist: measurement.waist,
        chest: measurement.chest,
        hips: measurement.hips,
        arms: measurement.arms,
        thighs: measurement.thighs,
        notes: measurement.notes ?? '',
        noteVisibleToClient: measurement.noteVisibleToClient ?? false,
      })
    } else if (open && !measurement) {
      reset({
        date: '',
        waist: undefined,
        chest: undefined,
        hips: undefined,
        arms: undefined,
        thighs: undefined,
        notes: '',
        noteVisibleToClient: false,
      })
    } else if (!open) {
      reset({
        date: '',
        waist: undefined,
        chest: undefined,
        hips: undefined,
        arms: undefined,
        thighs: undefined,
        notes: '',
        noteVisibleToClient: false,
      })
    }
  }, [open, measurement, reset])

  function onSubmit(values: BodyMeasurementFormValues): void {
    const isoDate = `${values.date}T00:00:00.000Z`
    const payload = {
      date: isoDate,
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
          onSuccess: () => {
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
        onSuccess: () => {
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
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) {
            onClose()
          }
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit measurement' : 'Add measurement'}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? 'Correct the measurements for this date. Date is YYYY-MM-DD.'
                : 'Record body measurements for this client. Date is YYYY-MM-DD.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
            <div className="grid gap-1.5">
              <Label htmlFor="measurement-date">Date</Label>
              <Controller
                control={control}
                name="date"
                render={({ field }) => (
                  <DatePicker
                    id="measurement-date"
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    ariaInvalid={errors.date ? true : undefined}
                    ariaDescribedBy={errors.date ? 'measurement-date-error' : undefined}
                  />
                )}
              />
              {errors.date && (
                <p id="measurement-date-error" role="alert" className="text-destructive text-xs">
                  {errors.date.message}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              {MEASUREMENT_FIELDS.map((field) => {
                const error = errors[field.key]
                return (
                  <div key={field.key} className="grid gap-1.5">
                    <Label htmlFor={field.id}>{field.label}</Label>
                    <Input
                      id={field.id}
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? `${field.id}-error` : undefined}
                      {...register(field.key)}
                    />
                    {error && (
                      <p id={`${field.id}-error`} role="alert" className="text-destructive text-xs">
                        {error.message as string}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="measurement-notes">Notes (optional)</Label>
              <Textarea
                id="measurement-notes"
                placeholder="e.g. fasted, post-workout, conditions"
                {...register('notes')}
              />
              <p className="text-muted-foreground text-xs">
                Coach note — visible here in the client's timeline. Use the toggle below to share it
                with the client later.
              </p>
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
                Something went wrong saving the measurement. Please try again.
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
                  {isEditing ? 'Save changes' : 'Add measurement'}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete measurement?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the measurement from{' '}
              {measurement ? toDateInputValue(measurement.date) : ''}. This cannot be undone.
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
