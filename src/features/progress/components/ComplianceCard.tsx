import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { SegmentedControl } from '@/components/ui/segmented'
import { Skeleton } from '@/components/ui/skeleton'
import type { PlanType } from '@/data/types'
import type { ComplianceMetric, CompliancePeriod, ComplianceResult } from '@/data/progress'
import { formatDecimal } from '@/i18n/format'
import { useComplianceRate } from '@/features/progress/hooks/useComplianceRate'

const PERIOD_VALUES: CompliancePeriod[] = ['week', 'month', '90day']

interface ComplianceCardProps {
  clientId: string
  planType: PlanType
  label: string
}

function formatRate(metric: ComplianceMetric): string {
  return metric.expected > 0 ? `${formatDecimal(Math.round(metric.rate * 100))}%` : '—'
}

export function ComplianceCard({ clientId, planType, label }: ComplianceCardProps) {
  const { t } = useTranslation()
  const [period, setPeriod] = useState<CompliancePeriod>('week')
  const { data, isPending, isError, refetch } = useComplianceRate(clientId, planType, period)
  const periodOptions = PERIOD_VALUES.map((value) => ({
    value,
    label: t(`progress:compliance.periods.${value}`),
  }))

  return (
    <div className="bg-card grid gap-3 rounded-md border p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-medium">{t('progress:compliance.heading', { label })}</h3>
        {isPending ? (
          <Skeleton className="h-8 w-32" />
        ) : (
          <SegmentedControl
            value={period}
            onChange={setPeriod}
            options={periodOptions}
            label={t('progress:compliance.periodLabel', { label })}
            className="w-auto text-nowrap"
          />
        )}
      </div>
      {isError ? (
        <QueryErrorState
          message={t('progress:compliance.loadError')}
          onRetry={() => refetch()}
          className="border-0 p-0"
        />
      ) : (
        <ComplianceMetrics data={isPending ? undefined : data} />
      )}
    </div>
  )
}

interface ComplianceMetricsProps {
  data: ComplianceResult | undefined
}

function ComplianceMetrics({ data }: ComplianceMetricsProps) {
  const { t } = useTranslation()
  if (!data) {
    return null
  }
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      <div className="grid gap-1">
        <dt className="text-muted-foreground text-xs font-medium">
          {t('progress:compliance.adherence')}
        </dt>
        <dd className="font-heading text-2xl font-semibold">{formatRate(data.adherence)}</dd>
        <dd className="text-muted-foreground text-sm">
          {data.adherence.expected > 0
            ? t('progress:compliance.itemsOnPlan', {
                completed: formatDecimal(data.adherence.completed),
                expected: formatDecimal(data.adherence.expected),
              })
            : t('progress:compliance.noItems')}
        </dd>
      </div>
      <div className="grid gap-1">
        <dt className="text-muted-foreground text-xs font-medium">
          {t('progress:compliance.cadence')}
        </dt>
        <dd className="font-heading text-2xl font-semibold">{formatRate(data.cadence)}</dd>
        <dd className="text-muted-foreground text-sm">
          {data.cadence.expected > 0
            ? t('progress:compliance.periodsChecked', {
                completed: formatDecimal(data.cadence.completed),
                expected: formatDecimal(data.cadence.expected),
              })
            : t('progress:compliance.noPeriods')}
        </dd>
      </div>
    </dl>
  )
}
