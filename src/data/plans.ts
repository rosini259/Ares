import { recordActivity } from './activityLog'
import { clone } from './clone'
import { createId, getDatabase } from './fixtures'
import { PLAN_TYPE_LABELS } from '@/lib/planPresets'
import { normalizeOptionalString } from '@/lib/utils'
import type { ActionResult, CheckInFrequency, Plan, PlanContent, PlanType, Result } from './types'

function getPlanById(planId: string): Plan | null {
  return getDatabase().plans.find((plan) => plan.id === planId) ?? null
}

export function getPlanTemplates(coachId: string): Plan[] {
  return clone(
    getDatabase().plans.filter((plan) => plan.coachId === coachId && plan.clientId === null),
  )
}

export function createPlanTemplate(
  coachId: string,
  type: PlanType,
  title: string,
  subType: string | null,
  subSubType: string | null,
  tags: string[],
  content: PlanContent,
): Plan {
  const database = getDatabase()
  const template: Plan = {
    id: createId(),
    coachId,
    clientId: null,
    type,
    title,
    subType: normalizeOptionalString(subType),
    subSubType: normalizeOptionalString(subSubType),
    tags: clone(tags),
    checkpointDate: null,
    checkInFrequency: null,
    isActive: false,
    content: clone(content),
    createdAt: new Date().toISOString(),
  }
  database.plans.push(template)
  return clone(template)
}

export function updatePlan(
  planId: string,
  title: string,
  subType: string | null,
  subSubType: string | null,
  tags: string[],
  content: PlanContent,
): Result<Plan, 'plan_not_found'> {
  const plan = getPlanById(planId)
  if (!plan) {
    return { success: false, reason: 'plan_not_found' }
  }
  plan.title = title
  plan.subType = normalizeOptionalString(subType)
  plan.subSubType = normalizeOptionalString(subSubType)
  plan.tags = clone(tags)
  plan.content = clone(content)
  if (plan.clientId) {
    recordActivity(plan.clientId, `${PLAN_TYPE_LABELS[plan.type]} plan "${plan.title}" updated`)
  }
  return { success: true, data: clone(plan) }
}

export function assignPlanToClient(
  planId: string,
  clientId: string,
  checkpointDate: string,
  checkInFrequency: CheckInFrequency,
): Result<Plan, 'template_not_found'> {
  const database = getDatabase()
  const template = getPlanById(planId)
  if (!template || template.clientId !== null) {
    return { success: false, reason: 'template_not_found' }
  }

  const assignedPlan: Plan = {
    id: createId(),
    coachId: template.coachId,
    clientId,
    type: template.type,
    title: template.title,
    subType: template.subType,
    subSubType: template.subSubType,
    tags: clone(template.tags),
    checkpointDate,
    checkInFrequency,
    isActive: true,
    content: clone(template.content),
    createdAt: new Date().toISOString(),
  }
  database.plans.push(assignedPlan)

  for (const plan of database.plans) {
    if (
      plan.id !== assignedPlan.id &&
      plan.clientId === clientId &&
      plan.type === assignedPlan.type &&
      plan.isActive
    ) {
      plan.isActive = false
    }
  }

  recordActivity(
    clientId,
    `${PLAN_TYPE_LABELS[assignedPlan.type]} plan "${assignedPlan.title}" assigned`,
  )
  return { success: true, data: clone(assignedPlan) }
}

export function getPlansForClient(clientId: string): Plan[] {
  return clone(getDatabase().plans.filter((plan) => plan.clientId === clientId))
}

export function getPlansForCoach(coachId: string): Plan[] {
  return clone(getDatabase().plans.filter((plan) => plan.coachId === coachId))
}

export function deletePlan(planId: string): ActionResult<'plan_not_found'> {
  const database = getDatabase()
  const plan = getPlanById(planId)
  if (!plan) {
    return { success: false, reason: 'plan_not_found' }
  }
  database.plans = database.plans.filter((existing) => existing.id !== planId)
  if (plan.clientId) {
    recordActivity(plan.clientId, `${PLAN_TYPE_LABELS[plan.type]} plan "${plan.title}" deleted`)
  }
  return { success: true }
}
