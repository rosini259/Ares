import { useTranslation } from 'react-i18next'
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
import { formatDecimal } from '@/i18n/format'
import { formatDate, formatSigned } from '@/lib/utils'
import {
  CHART_TOOLTIP_STYLE,
  CHART_TOOLTIP_TEXT_STYLE,
  chartMargin,
  xAxisProps,
  yAxisProps,
} from '../chartStyles'

const WEIGHT_DOT = { r: 3 }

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
}: BodyWeightBodyProps) {
  const { t, i18n } = useTranslation()
  const isRtl = i18n.language === 'ar'

  if (isPending) {
    return <Skeleton className="h-40" />
  }
  if (isError) {
    return (
      <QueryErrorState
        message={t('progress:weight.loadError')}
        onRetry={onRetry}
        className="border-0 p-0"
      />
    )
  }
  if (weightData.length >= 2) {
    return (
      <div className="grid gap-4">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={weightData} margin={chartMargin(isRtl)}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="label" {...xAxisProps(isRtl)} />
            <YAxis
              {...yAxisProps(isRtl)}
              unit={t('progress:weight.axisUnit')}
              tickFormatter={(value) => formatDecimal(Number(value))}
            />
            <Tooltip
              contentStyle={CHART_TOOLTIP_STYLE}
              labelStyle={CHART_TOOLTIP_TEXT_STYLE}
              itemStyle={CHART_TOOLTIP_TEXT_STYLE}
            />
            <Line
              type="monotone"
              dataKey="weight"
              name={t('progress:weight.seriesWeight')}
              stroke="hsl(var(--accent))"
              strokeWidth={2}
              dot={WEIGHT_DOT}
            />
          </LineChart>
        </ResponsiveContainer>
        <div className="grid gap-1">
          <h3 className="text-muted-foreground text-sm font-medium">
            {t('progress:weight.deltaTitle')}
          </h3>
          {hasDeltas ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={deltaData} margin={chartMargin(isRtl)}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" {...xAxisProps(isRtl)} />
                <YAxis
                  {...yAxisProps(isRtl)}
                  unit={t('progress:weight.axisUnit')}
                  tickFormatter={(value) => formatDecimal(Number(value))}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  labelStyle={CHART_TOOLTIP_TEXT_STYLE}
                  itemStyle={CHART_TOOLTIP_TEXT_STYLE}
                  formatter={(value: unknown) => {
                    const delta = typeof value === 'number' ? value : null
                    if (delta === null) return '-'
                    const signed = `${delta > 0 ? '+' : ''}${formatDecimal(delta)}`
                    return t('progress:weight.deltaTooltip', { value: signed })
                  }}
                />
                <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" />
                <Bar
                  dataKey="delta"
                  name={t('progress:weight.seriesChange')}
                  fill="hsl(var(--accent))"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted-foreground text-sm">{t('progress:weight.deltaEmpty')}</p>
          )}
        </div>
      </div>
    )
  }
  if (weightData.length === 1) {
    return (
      <p className="text-lg font-medium">
        {t('progress:weight.singleWeight', { weight: formatDecimal(weightData[0]?.weight ?? 0) })}{' '}
        <span className="text-muted-foreground text-sm">
          {t('progress:weight.recordedOn', { date: weightData[0]?.label ?? '' })}
        </span>
      </p>
    )
  }
  return <p className="text-muted-foreground text-sm">{t('progress:weight.empty')}</p>
}

interface BodyWeightSectionProps {
  clientId: string
}

export function BodyWeightSection({ clientId }: BodyWeightSectionProps) {
  const { t } = useTranslation()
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
        {t('progress:weight.heading')}
      </h2>
      {weightData.length >= 2 && firstWeight !== undefined && latestWeight !== undefined && (
        <p className="mb-3 text-sm">
          <span className="font-medium">
            {t('progress:weight.summary', {
              first: formatDecimal(firstWeight),
              latest: formatDecimal(latestWeight),
            })}
          </span>
          {weightChange !== null && (
            <span className="text-muted-foreground">
              {' '}
              {t('progress:weight.changed', { value: formatSigned(weightChange) })}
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
