import type { ReactElement } from 'react'
import { useState } from 'react'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { SegmentedControl } from '@/components/ui/segmented'
import { Skeleton } from '@/components/ui/skeleton'
import type { PlanType } from '@/data/types'
import type { ComplianceMetric, CompliancePeriod, ComplianceResult } from '@/data/progress'
import { useComplianceRate } from '@/features/progress/hooks/useComplianceRate'

const PERIODS: { value: CompliancePeriod; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: '90day', label: '90 days' },
]

interface ComplianceCardProps {
  clientId: string
  planType: PlanType
  label: string
}

function formatRate(metric: ComplianceMetric): string {
  return metric.expected > 0 ? `${Math.round(metric.rate * 100)}%` : '—'
}

export function ComplianceCard({ clientId, planType, label }: ComplianceCardProps): ReactElement {
  const [period, setPeriod] = useState<CompliancePeriod>('week')
  const { data, isPending, isError, refetch } = useComplianceRate(clientId, planType, period)

  return (
    <div className="bg-card grid gap-3 rounded-md border p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-medium">{label} compliance</h3>
        {isPending ? (
          <Skeleton className="h-8 w-32" />
        ) : (
          <SegmentedControl
            value={period}
            onChange={setPeriod}
            options={PERIODS}
            label={`${label} compliance period`}
            className="w-auto text-nowrap"
          />
        )}
      </div>
      {isError ? (
        <QueryErrorState
          message="Couldn't load compliance. Please try again."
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

function ComplianceMetrics({ data }: ComplianceMetricsProps): ReactElement | null {
  if (!data) {
    return null
  }
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      <div className="grid gap-1">
        <dt className="text-muted-foreground text-xs font-medium">Adherence</dt>
        <dd className="font-heading text-2xl font-semibold">{formatRate(data.adherence)}</dd>
        <dd className="text-muted-foreground text-sm">
          {data.adherence.expected > 0
            ? `${data.adherence.completed} of ${data.adherence.expected} items on plan`
            : 'No items logged'}
        </dd>
      </div>
      <div className="grid gap-1">
        <dt className="text-muted-foreground text-xs font-medium">Cadence</dt>
        <dd className="font-heading text-2xl font-semibold">{formatRate(data.cadence)}</dd>
        <dd className="text-muted-foreground text-sm">
          {data.cadence.expected > 0
            ? `${data.cadence.completed} of ${data.cadence.expected} periods checked in`
            : 'No periods due'}
        </dd>
      </div>
    </dl>
  )
}
