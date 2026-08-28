import { useQuery } from '@tanstack/react-query'
import { getComplianceRate, type CompliancePeriod } from '@/data/progress'
import type { PlanType } from '@/data/types'
import { progressKeys } from '@/lib/queryKeys'

export function useComplianceRate(clientId: string, planType: PlanType, period: CompliancePeriod) {
  return useQuery({
    queryKey: progressKeys.compliance(clientId, planType, period),
    queryFn: () => getComplianceRate(clientId, planType, period),
  })
}
