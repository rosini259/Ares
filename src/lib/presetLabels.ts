import type { TFunction } from 'i18next'
import type { CheckInFrequency, Coach, PlanType } from '@/data/types'

const PLAN_TYPE_KEYS: Record<PlanType, string> = {
  workout: 'planTypes.workout',
  nutrition: 'planTypes.nutrition',
  cardio: 'planTypes.cardio',
}

const SUB_TYPE_KEYS: Record<string, string> = {
  'full body': 'subTypes.fullBody',
  'upper & lower': 'subTypes.upperLower',
  ppl: 'subTypes.ppl',
  ulppl: 'subTypes.ulppl',
  arnold: 'subTypes.arnold',
  'pro split': 'subTypes.proSplit',
  deficit: 'subTypes.deficit',
  maintain: 'subTypes.maintain',
  surplus: 'subTypes.surplus',
  liss: 'subTypes.liss',
  miss: 'subTypes.miss',
  hiit: 'subTypes.hiit',
  'fartlek training': 'subTypes.fartlek',
  'circuit training': 'subTypes.circuit',
  other: 'subTypes.other',
}

const SUB_SUB_TYPE_KEYS: Record<string, string> = {
  upper: 'subSubTypes.upper',
  lower: 'subSubTypes.lower',
  push: 'subSubTypes.push',
  pull: 'subSubTypes.pull',
  legs: 'subSubTypes.legs',
  'chest & back': 'subSubTypes.chestBack',
  'shoulders & arms': 'subSubTypes.shouldersArms',
  chest: 'subSubTypes.chest',
  back: 'subSubTypes.back',
  'bi&tri': 'subSubTypes.biTri',
  shoulder: 'subSubTypes.shoulder',
  other: 'subSubTypes.other',
}

const PLAN_TAG_KEYS: Record<string, string> = {
  'intermittent fasting': 'tags.intermittentFasting',
  vegetarian: 'tags.vegetarian',
  vegan: 'tags.vegan',
  'high-protein': 'tags.highProtein',
  'low-carb': 'tags.lowCarb',
  'low-fat': 'tags.lowFat',
  keto: 'tags.keto',
}

const CLIENT_TAG_KEYS: Record<string, string> = {
  'weight loss': 'clientTags.weightLoss',
  strength: 'clientTags.strength',
  'nutrition-only': 'clientTags.nutritionOnly',
  vip: 'clientTags.vip',
  'new client': 'clientTags.newClient',
}

function localizedOrRaw(t: TFunction, keys: Record<string, string>, value: string): string {
  const key = keys[value.trim().toLowerCase()]
  return key ? t(`presets:${key}`) : value
}

export function planTypeLabel(t: TFunction, type: PlanType): string {
  return t(`presets:${PLAN_TYPE_KEYS[type]}`)
}

export function planSubTypeLabel(t: TFunction, value: string | null): string {
  if (!value) return ''
  return localizedOrRaw(t, SUB_TYPE_KEYS, value)
}

export function planSubSubTypeLabel(t: TFunction, value: string | null): string {
  if (!value) return ''
  return localizedOrRaw(t, SUB_SUB_TYPE_KEYS, value)
}

export function planTagLabel(t: TFunction, tag: string): string {
  return localizedOrRaw(t, PLAN_TAG_KEYS, tag)
}

export function clientTagLabel(t: TFunction, tag: string): string {
  return localizedOrRaw(t, CLIENT_TAG_KEYS, tag)
}

export function cadenceLabel(t: TFunction, frequency: CheckInFrequency): string {
  return t(`presets:cadence.${frequency}.label`)
}

export function cadenceBadge(t: TFunction, frequency: CheckInFrequency): string {
  return t(`presets:cadence.${frequency}.badge`)
}

export function cadenceDescription(t: TFunction, frequency: CheckInFrequency): string {
  return t(`presets:cadence.${frequency}.description`)
}

export function tierLabel(t: TFunction, tier: Coach['subscriptionTier']): string {
  return t(`presets:tiers.${tier}`)
}
