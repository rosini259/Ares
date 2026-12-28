import { describe, expect, it } from 'vitest'
import {
  assignPlanSchema,
  cardioContentSchema,
  nutritionContentSchema,
  planTitleSchema,
  workoutContentSchema,
} from '@/lib/validation/plan'
import { futureDate } from '../../../helpers/checkpointDates'
import { requireValue } from '../../../helpers/collections'

describe('planTitleSchema', () => {
  it('accepts a non-blank title', () => {
    expect(planTitleSchema.safeParse({ title: 'Full Body Foundation' }).success).toBe(true)
  })

  it('rejects a blank title', () => {
    const result = planTitleSchema.safeParse({ title: '   ' })
    expect(result.success).toBe(false)
  })
})

describe('workoutContentSchema', () => {
  it('accepts exercises with coerced numbers', () => {
    const result = workoutContentSchema.safeParse({
      exercises: [{ id: 'ex-1', name: 'Squat', targetSets: '4', targetReps: '8' }],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      const firstExercise = requireValue(result.data.exercises[0])
      expect(firstExercise.targetSets).toBe(4)
      expect(firstExercise.targetReps).toBe(8)
    }
  })

  it('rejects an empty exercise list', () => {
    const result = workoutContentSchema.safeParse({ exercises: [] })
    expect(result.success).toBe(false)
  })

  it('rejects a blank exercise name', () => {
    const result = workoutContentSchema.safeParse({
      exercises: [{ id: 'ex-2', name: '', targetSets: 3, targetReps: 10 }],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'exercises')).toBe(true)
    }
  })

  it('rejects an exercise without an id', () => {
    const result = workoutContentSchema.safeParse({
      exercises: [{ name: 'Squat', targetSets: 3, targetReps: 10 }],
    })
    expect(result.success).toBe(false)
  })

  it('rejects zero sets', () => {
    const result = workoutContentSchema.safeParse({
      exercises: [{ id: 'ex-3', name: 'Squat', targetSets: 0, targetReps: 10 }],
    })
    expect(result.success).toBe(false)
  })
})

describe('nutritionContentSchema', () => {
  it('accepts valid nutrition targets with matching meals', () => {
    const result = nutritionContentSchema.safeParse({
      targetCalories: 2000,
      targetMacros: { protein: 150, carbs: 200, fat: 70 },
      targetWater: 3,
      meals: [
        {
          id: 'meal-1',
          name: 'Breakfast',
          items: ['2 eggs', '100g oats'],
          targetCalories: 1000,
          targetMacros: { protein: 75, carbs: 100, fat: 35 },
        },
        {
          id: 'meal-2',
          name: 'Dinner',
          items: ['200g chicken', '150g rice'],
          targetCalories: 1000,
          targetMacros: { protein: 75, carbs: 100, fat: 35 },
        },
      ],
    })
    expect(result.success).toBe(true)
  })

  it('rejects meals that do not sum to the targets', () => {
    const result = nutritionContentSchema.safeParse({
      targetCalories: 2000,
      targetMacros: { protein: 150, carbs: 200, fat: 70 },
      targetWater: 3,
      meals: [
        {
          id: 'meal-3',
          name: 'Breakfast',
          items: ['2 eggs'],
          targetCalories: 500,
          targetMacros: { protein: 30, carbs: 40, fat: 20 },
        },
      ],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('targetCalories'))).toBe(true)
    }
  })

  it('rejects blank calories', () => {
    const result = nutritionContentSchema.safeParse({
      targetCalories: '',
      targetMacros: { protein: 150, carbs: 200, fat: 70 },
      targetWater: 3,
      meals: [],
    })
    expect(result.success).toBe(false)
  })

  it('rejects decimal plan targets and keeps water decimal', () => {
    const result = nutritionContentSchema.safeParse({
      targetCalories: 2000,
      targetMacros: { protein: 150.5, carbs: 200, fat: 70 },
      targetWater: 3.5,
      meals: [
        {
          id: 'meal-5',
          name: 'Breakfast',
          items: ['2 eggs'],
          targetCalories: 2000,
          targetMacros: { protein: 150.5, carbs: 200, fat: 70 },
        },
      ],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message)
      expect(messages).toContain('Protein must be a whole number')
      expect(messages).not.toContain('Water must be 0 or more')
    }
  })

  it('rejects decimal carbs and fat with whole-number messages', () => {
    const result = nutritionContentSchema.safeParse({
      targetCalories: 2000,
      targetMacros: { protein: 150, carbs: 200.5, fat: 70.5 },
      targetWater: 3,
      meals: [
        {
          id: 'meal-7',
          name: 'Breakfast',
          items: ['2 eggs'],
          targetCalories: 2000,
          targetMacros: { protein: 150, carbs: 200.5, fat: 70.5 },
        },
      ],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message)
      expect(messages).toContain('Carbs must be a whole number')
      expect(messages).toContain('Fat must be a whole number')
    }
  })

  it('rejects decimal meal macros and calories', () => {
    const result = nutritionContentSchema.safeParse({
      targetCalories: 2000,
      targetMacros: { protein: 150, carbs: 200, fat: 70 },
      targetWater: 3,
      meals: [
        {
          id: 'meal-6',
          name: 'Breakfast',
          items: ['2 eggs'],
          targetCalories: 2000.5,
          targetMacros: { protein: 150, carbs: 200, fat: 70 },
        },
      ],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message)
      expect(messages).toContain('Calories must be a whole number')
    }
  })
})

describe('cardioContentSchema', () => {
  it('accepts rep-based and duration-based exercises', () => {
    const result = cardioContentSchema.safeParse({
      exercises: [
        { id: 'cardio-1', name: 'Sprints', reps: 12, sets: 3 },
        { id: 'cardio-2', name: 'Treadmill', durationSeconds: 1800, sets: 1, targetCalories: 250 },
      ],
    })
    expect(result.success).toBe(true)
  })

  it('accepts an empty optional reps field as undefined', () => {
    const result = cardioContentSchema.safeParse({
      exercises: [{ id: 'cardio-3', name: 'Bike', reps: '', durationSeconds: 1800, sets: 1 }],
    })
    expect(result.success).toBe(true)
    if (result.success) {
      const firstExercise = requireValue(result.data.exercises[0])
      expect(firstExercise.reps).toBeUndefined()
      expect(firstExercise.durationSeconds).toBe(1800)
    }
  })

  it('rejects an exercise with neither reps nor a duration', () => {
    const result = cardioContentSchema.safeParse({
      exercises: [{ id: 'cardio-4', name: 'Bike', reps: '', durationSeconds: '', sets: 1 }],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('reps'))).toBe(true)
    }
  })

  it('rejects an empty exercise list', () => {
    expect(cardioContentSchema.safeParse({ exercises: [] }).success).toBe(false)
  })
})

describe('assignPlanSchema', () => {
  const checkpointDate = futureDate(7)

  it('accepts a complete assignment', () => {
    const result = assignPlanSchema.safeParse({
      clientId: '283d2513-4bd7-559c-a204-1e607d6b1bd9',
      checkpointDate,
      checkInFrequency: 'weekly',
    })
    expect(result.success).toBe(true)
  })

  it('rejects a missing client', () => {
    const result = assignPlanSchema.safeParse({
      clientId: '',
      checkpointDate,
      checkInFrequency: 'weekly',
    })
    expect(result.success).toBe(false)
  })

  it('rejects a missing checkpoint date', () => {
    const result = assignPlanSchema.safeParse({
      clientId: '283d2513-4bd7-559c-a204-1e607d6b1bd9',
      checkpointDate: '',
      checkInFrequency: 'weekly',
    })
    expect(result.success).toBe(false)
  })

  it('rejects a past checkpoint date', () => {
    const result = assignPlanSchema.safeParse({
      clientId: '283d2513-4bd7-559c-a204-1e607d6b1bd9',
      checkpointDate: '2020-01-01',
      checkInFrequency: 'weekly',
    })
    expect(result.success).toBe(false)
  })

  it('rejects a malformed checkpoint date', () => {
    const result = assignPlanSchema.safeParse({
      clientId: '283d2513-4bd7-559c-a204-1e607d6b1bd9',
      checkpointDate: '01/12/2026',
      checkInFrequency: 'weekly',
    })
    expect(result.success).toBe(false)
  })

  it('rejects an invalid frequency', () => {
    const result = assignPlanSchema.safeParse({
      clientId: '283d2513-4bd7-559c-a204-1e607d6b1bd9',
      checkpointDate,
      checkInFrequency: 'sometimes',
    })
    expect(result.success).toBe(false)
  })
})
