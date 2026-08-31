import type { ReactElement } from 'react'
import { useState } from 'react'
import { SegmentedControl } from '@/components/ui/segmented'
import { Skeleton } from '@/components/ui/skeleton'
import type { PlanType } from '@/data/types'
import type { CompliancePeriod } from '@/data/progress'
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

export function ComplianceCard({ clientId, planType, label }: ComplianceCardProps): ReactElement {
  const [period, setPeriod] = useState<CompliancePeriod>('week')
  const { data, isPending } = useComplianceRate(clientId, planType, period)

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
      {!isPending && data && (
        <div className="flex flex-wrap items-baseline gap-3">
          <p className="font-heading text-2xl font-semibold">
            {data.expected > 0 ? `${Math.round(data.rate * 100)}%` : '—'}
          </p>
          <p className="text-muted-foreground text-sm">
            {data.completed} of {data.expected} items on plan
          </p>
        </div>
      )}
    </div>
  )
}
