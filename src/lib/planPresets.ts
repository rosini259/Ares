import type { PlanType } from '@/data/types'

export const OTHER_OPTION = 'other'

export const PLAN_TYPE_LABELS: Record<PlanType, string> = {
  workout: 'Workout',
  nutrition: 'Nutrition',
  cardio: 'Cardio',
}

export const PLAN_SUBTYPE_PRESETS: Record<PlanType, string[]> = {
  workout: ['full body', 'upper & lower', 'ppl', 'ulppl', 'arnold', 'pro split'],
  nutrition: ['deficit', 'maintain', 'surplus'],
  cardio: ['LISS', 'MISS', 'HIIT', 'Fartlek Training', 'Circuit Training'],
}

export const PLAN_SUB_SUBTYPE_PRESETS: Record<string, string[]> = {
  'full body': [OTHER_OPTION],
  'upper & lower': ['upper', 'lower', OTHER_OPTION],
  ppl: ['push', 'pull', 'legs', OTHER_OPTION],
  ulppl: ['upper', 'lower', 'push', 'pull', 'legs', OTHER_OPTION],
  arnold: ['chest & back', 'shoulders & arms', 'legs', OTHER_OPTION],
  'pro split': ['chest', 'back', 'bi&tri', 'shoulder', 'legs', OTHER_OPTION],
}

export const PLAN_TAG_PRESETS: Record<PlanType, string[]> = {
  workout: [],
  nutrition: [
    'Intermittent Fasting',
    'Vegetarian',
    'Vegan',
    'High-Protein',
    'Low-Carb',
    'Low-Fat',
    'Keto',
  ],
  cardio: [],
}

export function getPlanSubTypePresets(type: PlanType): string[] {
  return PLAN_SUBTYPE_PRESETS[type]
}

export function getPlanSubSubTypePresets(subType: string): string[] {
  return PLAN_SUB_SUBTYPE_PRESETS[subType] ?? []
}

export function getPlanTagPresets(type: PlanType): string[] {
  return PLAN_TAG_PRESETS[type]
}
