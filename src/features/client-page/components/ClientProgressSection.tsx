import type { ReactElement } from 'react'
import { useState } from 'react'
import type { BodyMeasurement, ProgressPhoto } from '@/data/types'
import { AddBodyMeasurementDialog } from '@/features/progress/components/AddBodyMeasurementDialog'
import { AddProgressPhotoDialog } from '@/features/progress/components/AddProgressPhotoDialog'
import { BodyWeightSection } from '@/features/progress/components/BodyWeightSection'
import { MeasurementsSection } from '@/features/progress/components/MeasurementsSection'
import { ProgressPhotosSection } from '@/features/progress/components/ProgressPhotosSection'

interface ClientProgressSectionProps {
  clientId: string
}

export function ClientProgressSection({ clientId }: ClientProgressSectionProps): ReactElement {
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false)
  const [measurementDialogOpen, setMeasurementDialogOpen] = useState(false)
  const [editingPhoto, setEditingPhoto] = useState<ProgressPhoto | null>(null)
  const [editingMeasurement, setEditingMeasurement] = useState<BodyMeasurement | null>(null)

  function openAddPhoto(): void {
    setEditingPhoto(null)
    setPhotoDialogOpen(true)
  }

  function openEditPhoto(photo: ProgressPhoto): void {
    setEditingPhoto(photo)
    setPhotoDialogOpen(true)
  }

  function closePhotoDialog(): void {
    setPhotoDialogOpen(false)
    setEditingPhoto(null)
  }

  function openAddMeasurement(): void {
    setEditingMeasurement(null)
    setMeasurementDialogOpen(true)
  }

  function openEditMeasurement(measurement: BodyMeasurement): void {
    setEditingMeasurement(measurement)
    setMeasurementDialogOpen(true)
  }

  function closeMeasurementDialog(): void {
    setMeasurementDialogOpen(false)
    setEditingMeasurement(null)
  }

  return (
    <div className="grid gap-6">
      <BodyWeightSection clientId={clientId} />
      <MeasurementsSection
        clientId={clientId}
        onAdd={openAddMeasurement}
        onEdit={openEditMeasurement}
      />
      <ProgressPhotosSection clientId={clientId} onAdd={openAddPhoto} onEdit={openEditPhoto} />

      <AddProgressPhotoDialog
        clientId={clientId}
        open={photoDialogOpen}
        onClose={closePhotoDialog}
        photo={editingPhoto}
      />
      <AddBodyMeasurementDialog
        clientId={clientId}
        open={measurementDialogOpen}
        onClose={closeMeasurementDialog}
        measurement={editingMeasurement}
      />
    </div>
  )
}
