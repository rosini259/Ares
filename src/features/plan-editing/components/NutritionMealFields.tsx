import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/shared/FormField'
import { Input } from '@/components/ui/input'
import type { NutritionFormInput } from './nutritionFormModel'
import { MealItemsField } from './MealItemsField'

import { MACRO_KEYS } from './nutritionFormModel'

interface NutritionMealFieldsProps {
  index: number
  register: UseFormRegister<NutritionFormInput>
  errors: FieldErrors<NutritionFormInput>
}

export function NutritionMealFields({ index, register, errors }: NutritionMealFieldsProps) {
  const { t } = useTranslation()
  return (
    <div className="grid gap-3">
      <FormField
        id={`nutrition-meal-${index}-name`}
        label={t('plans:nutrition.mealName')}
        error={errors.meals?.[index]?.name?.message}
      >
        {(aria) => (
          <Input
            {...aria}
            placeholder={t('plans:nutrition.mealNamePlaceholder')}
            {...register(`meals.${index}.name`)}
          />
        )}
      </FormField>
      <FormField
        id={`nutrition-meal-${index}-time`}
        label={t('plans:nutrition.mealTime')}
        error={errors.meals?.[index]?.time?.message}
      >
        {(aria) => (
          <Input
            {...aria}
            placeholder={t('plans:nutrition.mealTimePlaceholder')}
            {...register(`meals.${index}.time`)}
          />
        )}
      </FormField>

      <MealItemsField mealIndex={index} />

      <div className="grid grid-cols-4 gap-2">
        <FormField
          id={`nutrition-meal-${index}-calories`}
          label={t('plans:nutrition.kcal')}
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
        {MACRO_KEYS.map((key) => (
          <FormField
            key={key}
            id={`nutrition-meal-${index}-${key}`}
            label={t(`plans:nutrition.macroShort.${key}`)}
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
