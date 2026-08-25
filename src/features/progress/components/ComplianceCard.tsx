import type { ReactElement } from 'react'
import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import type { PlanType } from '@/data/types'
import type { CompliancePeriod } from '@/data/progress'
import { cn } from '@/lib/utils'
import { useComplianceRate } from '@/features/progress/hooks/useComplianceRate'

const PERIODS: { value: CompliancePeriod; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: '90day', label: '90days' },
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
          <div
            role="group"
            aria-label={`${label} compliance period`}
            className="flex items-center gap-1 rounded-md border p-0.5"
          >
            {PERIODS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={period === option.value}
                onClick={() => setPeriod(option.value)}
                className={cn(
                  'interactive-base focus-ring rounded-sm px-2 py-1 text-xs font-medium transition-colors duration-150',
                  period === option.value
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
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
