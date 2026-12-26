import type { ReactElement } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import {
  getBodyWeightDeltaPoints,
  getBodyWeightPoints,
  getWeightChange,
} from '@/features/check-ins/checkInStats'
import { useCheckIns } from '@/features/check-ins/hooks/useCheckIns'
import { formatDate, formatSigned } from '@/lib/utils'

const TOOLTIP_STYLE = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  color: 'hsl(var(--foreground))',
  borderRadius: '6px',
} as const

interface WeightPoint {
  label: string
  weight: number
}

interface WeightDeltaPoint {
  label: string
  delta: number | null
}

interface BodyWeightBodyProps {
  isPending: boolean
  isError: boolean
  onRetry: () => void
  weightData: WeightPoint[]
  deltaData: WeightDeltaPoint[]
  hasDeltas: boolean
}

function BodyWeightBody({
  isPending,
  isError,
  onRetry,
  weightData,
  deltaData,
  hasDeltas,
}: BodyWeightBodyProps): ReactElement {
  if (isPending) {
    return <Skeleton className="h-40" />
  }
  if (isError) {
    return (
      <QueryErrorState
        message="Couldn't load body weight. Please try again."
        onRetry={onRetry}
        className="border-0 p-0"
      />
    )
  }
  if (weightData.length >= 2) {
    return (
      <div className="grid gap-4">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={weightData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} unit=" kg" />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
              itemStyle={{ color: 'hsl(var(--foreground))' }}
            />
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
                  contentStyle={TOOLTIP_STYLE}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                  formatter={(value: unknown) => {
                    const delta = typeof value === 'number' ? value : null
                    return delta === null ? '-' : `${delta > 0 ? '+' : ''}${delta} kg`
                  }}
                />
                <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" />
                <Bar
                  dataKey="delta"
                  name="Change (kg)"
                  fill="hsl(var(--accent))"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted-foreground text-sm">
              No change to compare yet — record a second weighing.
            </p>
          )}
        </div>
      </div>
    )
  }
  if (weightData.length === 1) {
    return (
      <p className="text-lg font-medium">
        {weightData[0]?.weight} kg{' '}
        <span className="text-muted-foreground text-sm">recorded {weightData[0]?.label}</span>
      </p>
    )
  }
  return <p className="text-muted-foreground text-sm">No body weight recorded yet.</p>
}

interface BodyWeightSectionProps {
  clientId: string
}

export function BodyWeightSection({ clientId }: BodyWeightSectionProps): ReactElement {
  const { data: checkIns, isPending, isError, refetch } = useCheckIns(clientId)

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

  return (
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
      <BodyWeightBody
        isPending={isPending}
        isError={isError}
        onRetry={() => refetch()}
        weightData={weightData}
        deltaData={deltaData}
        hasDeltas={hasDeltas}
      />
    </section>
  )
}
