import type { ReactElement } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { FormField } from '@/components/shared/FormField'
import { Input } from '@/components/ui/input'
import type { NutritionFormInput } from './nutritionFormModel'
import { MealItemsField } from './MealItemsField'

import { MACRO_LABELS } from './nutritionFormModel'

interface NutritionMealFieldsProps {
  index: number
  register: UseFormRegister<NutritionFormInput>
  errors: FieldErrors<NutritionFormInput>
}

export function NutritionMealFields({
  index,
  register,
  errors,
}: NutritionMealFieldsProps): ReactElement {
  return (
    <div className="grid gap-3">
      <FormField
        id={`nutrition-meal-${index}-name`}
        label="Meal name"
        error={errors.meals?.[index]?.name?.message}
      >
        {(aria) => (
          <Input {...aria} placeholder="e.g. Breakfast" {...register(`meals.${index}.name`)} />
        )}
      </FormField>
      <FormField
        id={`nutrition-meal-${index}-time`}
        label="Time (optional)"
        error={errors.meals?.[index]?.time?.message}
      >
        {(aria) => (
          <Input {...aria} placeholder="e.g. 08:00" {...register(`meals.${index}.time`)} />
        )}
      </FormField>

      <MealItemsField mealIndex={index} />

      <div className="grid grid-cols-4 gap-2">
        <FormField
          id={`nutrition-meal-${index}-calories`}
          label="Kcal"
          error={errors.meals?.[index]?.targetCalories?.message}
        >
          {(aria) => (
            <Input
              {...aria}
              type="number"
              inputMode="numeric"
              {...register(`meals.${index}.targetCalories`)}
            />
          )}
        </FormField>
        {MACRO_LABELS.map(({ key, short }) => (
          <FormField
            key={key}
            id={`nutrition-meal-${index}-${key}`}
            label={short}
            error={errors.meals?.[index]?.targetMacros?.[key]?.message}
          >
            {(aria) => (
              <Input
                {...aria}
                type="number"
                inputMode="numeric"
                {...register(`meals.${index}.targetMacros.${key}`)}
              />
            )}
          </FormField>
        ))}
      </div>
    </div>
  )
}
