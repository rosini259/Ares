import { createId, getDatabase } from './fixtures'
import type { CheckInFrequency, Plan, PlanContent, PlanType, PlanVersion } from './types'

function getPlanById(planId: string): Plan | null {
  return getDatabase().plans.find((plan) => plan.id === planId) ?? null
}

function getVersionsForPlan(planId: string): PlanVersion[] {
  return getDatabase()
    .planVersions.filter((version) => version.planId === planId)
    .sort((a, b) => a.versionNumber - b.versionNumber)
}

export function getPlanTemplates(coachId: string): Plan[] {
  return getDatabase().plans.filter((plan) => plan.coachId === coachId && plan.clientId === null)
}

export function createPlanTemplate(
  coachId: string,
  type: PlanType,
  title: string,
  content: PlanContent,
): Plan {
  const database = getDatabase()
  const template: Plan = {
    id: createId('plan'),
    coachId,
    clientId: null,
    type,
    title,
    checkpointDate: null,
    checkInFrequency: null,
    isActive: false,
    createdAt: new Date().toISOString(),
  }
  database.plans.push(template)
  const version: PlanVersion = {
    id: createId('version'),
    planId: template.id,
    versionNumber: 1,
    content: structuredClone(content),
    createdAt: template.createdAt,
  }
  database.planVersions.push(version)
  return template
}

export function editPlanTemplate(planId: string, content: PlanContent): Plan {
  const template = getPlanById(planId)
  if (!template || template.clientId !== null) {
    throw new Error(`Template ${planId} not found`)
  }
  const latestVersion = getVersionsForPlan(planId).at(-1)
  if (!latestVersion) {
    throw new Error(`Template ${planId} has no versions`)
  }
  latestVersion.content = structuredClone(content)
  return template
}

export function assignPlanToClient(
  planId: string,
  clientId: string,
  checkpointDate: string,
  checkInFrequency: CheckInFrequency,
): Plan {
  const database = getDatabase()
  const template = getPlanById(planId)
  if (!template || template.clientId !== null) {
    throw new Error(`Template ${planId} not found`)
  }
  const latestTemplateVersion = getVersionsForPlan(planId).at(-1)
  if (!latestTemplateVersion) {
    throw new Error(`Template ${planId} has no content to assign`)
  }

  const assignedPlan: Plan = {
    id: createId('plan'),
    coachId: template.coachId,
    clientId,
    type: template.type,
    title: template.title,
    checkpointDate,
    checkInFrequency,
    isActive: true,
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

  database.planVersions.push({
    id: createId('version'),
    planId: assignedPlan.id,
    versionNumber: 1,
    content: structuredClone(latestTemplateVersion.content),
    createdAt: assignedPlan.createdAt,
  })

  return assignedPlan
}

export function getPlansForClient(clientId: string): Plan[] {
  return getDatabase().plans.filter((plan) => plan.clientId === clientId)
}

export function getPlanVersions(planId: string): PlanVersion[] {
  return getVersionsForPlan(planId)
}

export function saveNewPlanVersion(
  planId: string,
  content: PlanContent,
): { success: true; version: PlanVersion } | { success: false; reason: 'version_cap_reached' } {
  const plan = getPlanById(planId)
  if (!plan) {
    throw new Error(`Plan ${planId} not found`)
  }
  const versions = getVersionsForPlan(planId)
  const latestVersionNumber = versions.at(-1)?.versionNumber ?? 0
  if (latestVersionNumber >= 3) {
    return { success: false, reason: 'version_cap_reached' }
  }

  const version: PlanVersion = {
    id: createId('version'),
    planId,
    versionNumber: latestVersionNumber + 1,
    content: structuredClone(content),
    createdAt: new Date().toISOString(),
  }
  getDatabase().planVersions.push(version)
  plan.isActive = true
  return { success: true, version }
}

export function deletePlanVersion(
  versionId: string,
): { success: true } | { success: false; reason: 'last_version' } {
  const database = getDatabase()
  const version = database.planVersions.find((v) => v.id === versionId)
  if (!version) {
    throw new Error(`Version ${versionId} not found`)
  }
  const planVersionCount = database.planVersions.filter((v) => v.planId === version.planId).length
  if (planVersionCount <= 1) {
    return { success: false, reason: 'last_version' }
  }
  database.planVersions = database.planVersions.filter((v) => v.id !== versionId)
  return { success: true }
}
