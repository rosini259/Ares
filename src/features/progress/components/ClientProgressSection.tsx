import type { ReactElement } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'
import type { BodyMeasurement } from '@/data/types'
import {
  getBodyWeightDeltaPoints,
  getBodyWeightPoints,
  getWeightChange,
} from '@/features/check-ins/checkInStats'
import { useCheckIns } from '@/features/check-ins/hooks/useCheckIns'
import { formatDate } from '@/lib/utils'
import { useBodyMeasurements } from '@/features/progress/hooks/useBodyMeasurements'
import { useProgressPhotos } from '@/features/progress/hooks/useProgressPhotos'

const MEASUREMENT_KEYS = ['waist', 'chest', 'hips', 'arms', 'thighs'] as const

const MEASUREMENT_COLORS: Record<(typeof MEASUREMENT_KEYS)[number], string> = {
  waist: 'hsl(var(--accent))',
  chest: 'hsl(var(--success))',
  hips: 'hsl(var(--warning))',
  arms: 'hsl(var(--muted-foreground))',
  thighs: 'hsl(var(--destructive))',
}

const MEASUREMENT_LABELS: Record<(typeof MEASUREMENT_KEYS)[number], string> = {
  waist: 'Waist',
  chest: 'Chest',
  hips: 'Hips',
  arms: 'Arms',
  thighs: 'Thighs',
}

function formatSigned(value: number): string {
  return `${value >= 0 ? '+' : '-'}${Math.abs(value)}`
}

interface ClientProgressSectionProps {
  clientId: string
}

function measurementKeysPresent(
  measurements: BodyMeasurement[],
): (typeof MEASUREMENT_KEYS)[number][] {
  return MEASUREMENT_KEYS.filter((key) =>
    measurements.some((measurement) => measurement[key] !== undefined),
  )
}

export function ClientProgressSection({ clientId }: ClientProgressSectionProps): ReactElement {
  const { data: checkIns, isPending: weightPending } = useCheckIns(clientId)
  const { data: measurements, isPending: measurementsPending } = useBodyMeasurements(clientId)
  const { data: photos, isPending: photosPending } = useProgressPhotos(clientId)

  const weightData = getBodyWeightPoints(checkIns ?? []).map((point) => ({
    label: formatDate(point.date),
    weight: point.weight,
  }))
  const firstWeight = weightData[0]?.weight
  const latestWeight = weightData[weightData.length - 1]?.weight
  const weightChange = getWeightChange(checkIns ?? [])
  const deltaData = getBodyWeightDeltaPoints(checkIns ?? []).map((point) => ({
    label: formatDate(point.date),
    delta: point.delta,
  }))
  const hasDeltas = deltaData.some((point) => point.delta !== null)

  const measurementData = (measurements ?? []).map((measurement) => ({
    label: formatDate(measurement.date),
    ...measurement,
  }))
  const presentKeys = measurementKeysPresent(measurements ?? [])

  return (
    <div className="grid gap-6">
      <section aria-labelledby="progress-weight-heading" className="bg-card rounded-md border p-4">
        <h2 id="progress-weight-heading" className="font-heading mb-3 font-semibold">
          Body weight
        </h2>
        {weightData.length >= 2 && firstWeight !== undefined && latestWeight !== undefined && (
          <p className="mb-3 text-sm">
            <span className="font-medium">
              {firstWeight} kg → {latestWeight} kg
            </span>
            {weightChange !== null && (
              <span className="text-muted-foreground">
                {' '}
                · changed {formatSigned(weightChange)} kg
              </span>
            )}
          </p>
        )}
        {weightPending ? (
          <Skeleton className="h-40" />
        ) : weightData.length >= 2 ? (
          <div className="grid gap-4">
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={weightData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} unit=" kg" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="weight"
                  name="Weight (kg)"
                  stroke="hsl(var(--accent))"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="grid gap-1">
              <h3 className="text-muted-foreground text-sm font-medium">Change per check-in</h3>
              {hasDeltas ? (
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={deltaData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} unit=" kg" />
                    <Tooltip
                      formatter={(value: unknown) => {
                        const delta = typeof value === 'number' ? value : null
                        return delta === null ? '-' : `${delta > 0 ? '+' : ''}${delta} kg`
                      }}
                    />
                    <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" />
                    <Bar dataKey="delta" name="Change (kg)" radius={[2, 2, 0, 0]}>
                      {deltaData.map((point) => (
                        <Cell
                          key={point.label}
                          fill={
                            point.delta === null
                              ? 'transparent'
                              : point.delta >= 0
                                ? 'hsl(var(--accent))'
                                : 'hsl(var(--destructive))'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted-foreground text-sm">
                  No change to compare yet — record a second weighing.
                </p>
              )}
            </div>
          </div>
        ) : weightData.length === 1 ? (
          <p className="text-lg font-medium">
            {weightData[0]?.weight} kg{' '}
            <span className="text-muted-foreground text-sm">recorded {weightData[0]?.label}</span>
          </p>
        ) : (
          <p className="text-muted-foreground text-sm">No body weight recorded yet.</p>
        )}
      </section>

      <section
        aria-labelledby="progress-measurements-heading"
        className="bg-card rounded-md border p-4"
      >
        <h2 id="progress-measurements-heading" className="font-heading mb-3 font-semibold">
          Measurements
        </h2>
        {measurementsPending ? (
          <Skeleton className="h-40" />
        ) : measurementData.length > 0 && presentKeys.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={measurementData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip />
              <Legend />
              {presentKeys.map((key) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={MEASUREMENT_LABELS[key]}
                  stroke={MEASUREMENT_COLORS[key]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-muted-foreground text-sm">No measurements recorded yet.</p>
        )}
      </section>

      <section aria-labelledby="progress-photos-heading">
        <h2 id="progress-photos-heading" className="font-heading mb-3 text-lg font-semibold">
          Progress photos
        </h2>
        {photosPending ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        ) : photos && photos.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <figure key={photo.id} className="bg-card rounded-md border p-2">
                <img
                  src={photo.imageUrl}
                  alt={`Progress photo from ${formatDate(photo.date)}`}
                  className="bg-surface aspect-square w-full rounded-sm object-cover"
                />
                <figcaption className="text-muted-foreground px-1 py-2 text-xs">
                  {formatDate(photo.date)}
                  {photo.notes ? ` · ${photo.notes}` : ''}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">No progress photos yet.</p>
        )}
      </section>
    </div>
  )
}
