import type { ReactElement } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { BodyMeasurement } from '@/data/types'
import { useBodyMeasurements } from '@/features/progress/hooks/useBodyMeasurements'
import { formatDate } from '@/lib/utils'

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
const TOOLTIP_STYLE = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  color: 'hsl(var(--foreground))',
  borderRadius: '6px',
} as const

function measurementKeysPresent(
  measurements: BodyMeasurement[],
): (typeof MEASUREMENT_KEYS)[number][] {
  return MEASUREMENT_KEYS.filter((key) =>
    measurements.some((measurement) => measurement[key] !== undefined),
  )
}

interface MeasurementsSectionProps {
  clientId: string
  onAdd: () => void
  onEdit: (measurement: BodyMeasurement) => void
}

export function MeasurementsSection({
  clientId,
  onAdd,
  onEdit,
}: MeasurementsSectionProps): ReactElement {
  const { data: measurements, isPending } = useBodyMeasurements(clientId)

  const measurementData = (measurements ?? []).map((measurement) => ({
    ...measurement,
    label: formatDate(measurement.date),
    rawDate: measurement.date,
  }))
  const presentKeys = measurementKeysPresent(measurements ?? [])

  function handleChartClick(data: unknown): void {
    const payload = data as { activePayload?: { payload: { id: string } }[] } | null
    const id = payload?.activePayload?.[0]?.payload?.id
    if (!id) return
    const found = (measurements ?? []).find((m) => m.id === id)
    if (found) onEdit(found)
  }

  function renderDot(color: string) {
    return (props: unknown): ReactElement | null => {
      const dotProps = props as {
        cx?: number
        cy?: number
        payload?: BodyMeasurement & { label: string }
        value?: number | null
      }
      if (dotProps.value == null || dotProps.cx == null || dotProps.cy == null) {
        return null
      }
      const payload = dotProps.payload
      return (
        <circle
          cx={dotProps.cx}
          cy={dotProps.cy}
          r={4}
          fill={color}
          stroke="hsl(var(--card))"
          strokeWidth={1}
          style={{ cursor: 'pointer' }}
          onClick={() => {
            if (payload?.id) {
              const found = (measurements ?? []).find((m) => m.id === payload.id)
              if (found) onEdit(found)
            }
          }}
        />
      )
    }
  }

  function renderActiveDot(color: string) {
    return (props: unknown): ReactElement | null => {
      const dotProps = props as {
        cx?: number
        cy?: number
        payload?: BodyMeasurement & { label: string }
        value?: number | null
      }
      if (dotProps.value == null || dotProps.cx == null || dotProps.cy == null) {
        return null
      }
      const payload = dotProps.payload
      return (
        <circle
          cx={dotProps.cx}
          cy={dotProps.cy}
          r={6}
          fill={color}
          stroke="hsl(var(--card))"
          strokeWidth={2}
          style={{ cursor: 'pointer' }}
          onClick={() => {
            if (payload?.id) {
              const found = (measurements ?? []).find((m) => m.id === payload.id)
              if (found) onEdit(found)
            }
          }}
        />
      )
    }
  }

  return (
    <section
      aria-labelledby="progress-measurements-heading"
      className="bg-card rounded-md border p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="progress-measurements-heading" className="font-heading font-semibold">
          Measurements
        </h2>
        <Button type="button" size="sm" variant="outline" onClick={onAdd}>
          Add measurement
        </Button>
      </div>
      {isPending ? (
        <Skeleton className="h-40" />
      ) : measurementData.length > 0 && presentKeys.length > 0 ? (
        <div className="grid gap-3">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart
              data={measurementData}
              margin={{ top: 8, right: 16, bottom: 8, left: 0 }}
              onClick={handleChartClick}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
                itemStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Legend />
              {presentKeys.map((key) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={MEASUREMENT_LABELS[key]}
                  stroke={MEASUREMENT_COLORS[key]}
                  strokeWidth={2}
                  dot={renderDot(MEASUREMENT_COLORS[key]) as unknown as boolean}
                  activeDot={renderActiveDot(MEASUREMENT_COLORS[key]) as unknown as boolean}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <p className="text-muted-foreground text-xs">Click a point to edit that measurement.</p>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">No measurements recorded yet.</p>
      )}
    </section>
  )
}
