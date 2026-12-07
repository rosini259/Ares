import { z } from 'zod'
import { nutritionContentSchema } from '@/lib/validation/plan'

export type NutritionFormInput = z.input<typeof nutritionContentSchema>
export type NutritionFormValues = z.infer<typeof nutritionContentSchema>

export function createMeal(): NutritionFormInput['meals'][number] {
  return {
    id: crypto.randomUUID(),
    name: '',
    items: [''],
    targetCalories: 0,
    targetMacros: { protein: 0, carbs: 0, fat: 0 },
  }
}

export const NUTRITION_DEFAULT_VALUES: NutritionFormInput = {
  targetCalories: 2000,
  targetMacros: { protein: 150, carbs: 200, fat: 70 },
  targetWater: 3,
  meals: [createMeal()],
  notes: '',
}

export const MACRO_LABELS = [
  { key: 'protein', label: 'Protein (g)', short: 'Protein' },
  { key: 'carbs', label: 'Carbs (g)', short: 'Carbs' },
  { key: 'fat', label: 'Fat (g)', short: 'Fat' },
] as const
