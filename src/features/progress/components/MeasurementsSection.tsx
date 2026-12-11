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
import { formatDate, isRecord } from '@/lib/utils'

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

function getClickedMeasurementId(data: unknown): string | undefined {
  if (!isRecord(data)) return undefined
  const activePayload = data.activePayload
  if (!Array.isArray(activePayload)) return undefined
  const first: unknown = activePayload[0]
  if (!isRecord(first)) return undefined
  const payload = first.payload
  if (!isRecord(payload)) return undefined
  return typeof payload.id === 'string' ? payload.id : undefined
}

function getDotGeometry(props: unknown): { cx: number; cy: number; id?: string } | null {
  if (!isRecord(props)) return null
  const { cx, cy, value, payload } = props
  if (typeof cx !== 'number' || typeof cy !== 'number' || value == null) return null
  const id = isRecord(payload) && typeof payload.id === 'string' ? payload.id : undefined
  return { cx, cy, id }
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
    handleEditId(getClickedMeasurementId(data))
  }

  function renderDot(color: string) {
    return (props: unknown): ReactElement | null => {
      const dot = getDotGeometry(props)
      if (!dot) return null
      return (
        <circle
          cx={dot.cx}
          cy={dot.cy}
          r={4}
          fill={color}
          stroke="hsl(var(--card))"
          strokeWidth={1}
          style={{ cursor: 'pointer' }}
          onClick={() => handleEditId(dot.id)}
        />
      )
    }
  }

  function renderActiveDot(color: string) {
    return (props: unknown): ReactElement | null => {
      const dot = getDotGeometry(props)
      if (!dot) return null
      return (
        <circle
          cx={dot.cx}
          cy={dot.cy}
          r={6}
          fill={color}
          stroke="hsl(var(--card))"
          strokeWidth={2}
          style={{ cursor: 'pointer' }}
          onClick={() => handleEditId(dot.id)}
        />
      )
    }
  }

  function handleEditId(id: string | undefined): void {
    if (!id) return
    const found = (measurements ?? []).find((m) => m.id === id)
    if (found) onEdit(found)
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
                  dot={renderDot(MEASUREMENT_COLORS[key])}
                  activeDot={renderActiveDot(MEASUREMENT_COLORS[key])}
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
