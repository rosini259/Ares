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
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import type { BodyMeasurement } from '@/data/types'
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

interface MeasurementDotProps {
  color: string
  active?: boolean
  cx?: number
  cy?: number
  value?: unknown
  payload?: unknown
  onEditId: (id: string | undefined) => void
}

function MeasurementDot({
  color,
  active = false,
  cx,
  cy,
  value,
  payload,
  onEditId,
}: MeasurementDotProps): ReactElement | null {
  if (typeof cx !== 'number' || typeof cy !== 'number' || value == null) return null
  const id = isRecord(payload) && typeof payload.id === 'string' ? payload.id : undefined
  return (
    <circle
      cx={cx}
      cy={cy}
      r={active ? 6 : 4}
      fill={color}
      stroke="hsl(var(--card))"
      strokeWidth={active ? 2 : 1}
      style={{ cursor: 'pointer' }}
      onClick={() => onEditId(id)}
    />
  )
}

interface MeasurementsContentProps {
  measurements: BodyMeasurement[] | undefined
  isPending: boolean
  isError: boolean
  onRetry: () => void
  onEdit: (measurement: BodyMeasurement) => void
}

export function MeasurementsContent({
  measurements,
  isPending,
  isError,
  onRetry,
  onEdit,
}: MeasurementsContentProps): ReactElement {
  const measurementData = (measurements ?? []).map((measurement) => ({
    ...measurement,
    label: formatDate(measurement.date),
    rawDate: measurement.date,
  }))
  const presentKeys = measurementKeysPresent(measurements ?? [])

  function handleEditId(id: string | undefined): void {
    if (!id) return
    const found = (measurements ?? []).find((measurement) => measurement.id === id)
    if (found) onEdit(found)
  }

  function handleChartClick(data: unknown): void {
    handleEditId(getClickedMeasurementId(data))
  }

  if (isPending) {
    return <Skeleton className="h-40" />
  }
  if (isError) {
    return (
      <QueryErrorState
        message="Couldn't load measurements. Please try again."
        onRetry={onRetry}
        className="border-0 p-0"
      />
    )
  }
  if (measurementData.length > 0 && presentKeys.length > 0) {
    return (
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
                dot={<MeasurementDot color={MEASUREMENT_COLORS[key]} onEditId={handleEditId} />}
                activeDot={
                  <MeasurementDot color={MEASUREMENT_COLORS[key]} active onEditId={handleEditId} />
                }
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
        <p className="text-muted-foreground text-xs">Click a point to edit that measurement.</p>
      </div>
    )
  }
  return <p className="text-muted-foreground text-sm">No measurements recorded yet.</p>
}
