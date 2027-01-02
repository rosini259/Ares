import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import type { BodyMeasurement } from '@/data/types'
import { useBodyMeasurements } from '@/features/progress/hooks/useBodyMeasurements'
import { MeasurementsContent } from './MeasurementsContent'

interface MeasurementsSectionProps {
  clientId: string
  onAdd: () => void
  onEdit: (measurement: BodyMeasurement) => void
}

export function MeasurementsSection({ clientId, onAdd, onEdit }: MeasurementsSectionProps) {
  const { t } = useTranslation()
  const { data: measurements, isPending, isError, refetch } = useBodyMeasurements(clientId)

  return (
    <section
      aria-labelledby="progress-measurements-heading"
      className="bg-card rounded-md border p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="progress-measurements-heading" className="font-heading font-semibold">
          {t('progress:measurements.heading')}
        </h2>
        <Button type="button" size="sm" variant="outline" onClick={onAdd}>
          {t('progress:measurements.add')}
        </Button>
      </div>
      <MeasurementsContent
        measurements={measurements}
        isPending={isPending}
        isError={isError}
        onRetry={() => refetch()}
        onEdit={onEdit}
      />
    </section>
  )
}
