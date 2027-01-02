import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/shared/FormField'
import { FormSubmitButton } from '@/components/shared/FormSubmitButton'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { PlanContent } from '@/data/types'
import { formatNumber } from '@/i18n/format'
import { isContentEqual } from '@/lib/utils'
import { nutritionContentSchema } from '@/lib/validation/plan'
import { SortableListEditor } from '@/features/plan-editing/components/SortableListEditor'
import { NutritionMealFields } from './NutritionMealFields'
import {
  createMeal,
  MACRO_KEYS,
  NUTRITION_DEFAULT_VALUES,
  type NutritionFormInput,
  type NutritionFormValues,
} from './nutritionFormModel'

interface NutritionContentFormProps {
  initialContent?: PlanContent
  submitLabel: string
  isSubmitting: boolean
  error: string | null
  onSubmit: (content: PlanContent) => void
  submitDisabled?: boolean
  onDirtyChange?: (dirty: boolean) => void
}

export function NutritionContentForm({
  initialContent,
  submitLabel,
  isSubmitting,
  error,
  onSubmit,
  submitDisabled,
  onDirtyChange,
}: NutritionContentFormProps) {
  const { t } = useTranslation()
  const parsedInitial = nutritionContentSchema.safeParse(initialContent)
  const form = useForm<NutritionFormInput, unknown, NutritionFormValues>({
    resolver: zodResolver(nutritionContentSchema),
    defaultValues: parsedInitial.success ? parsedInitial.data : NUTRITION_DEFAULT_VALUES,
  })
  const { register, control, handleSubmit, formState } = form
  const { errors } = formState
  const { fields, append, remove, move } = useFieldArray({ control, name: 'meals' })
  const watchedContent = useWatch({ control })
  const initialContentRef = useRef<unknown>(
    parsedInitial.success ? parsedInitial.data : NUTRITION_DEFAULT_VALUES,
  )

  useEffect(() => {
    onDirtyChange?.(!isContentEqual(watchedContent, initialContentRef.current))
  }, [watchedContent, onDirtyChange])

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <FormField
          id="nutrition-calories"
          label={t('plans:common.targetCalories')}
          error={errors.targetCalories?.message}
        >
          {(aria) => (
            <Input {...aria} type="number" inputMode="numeric" {...register('targetCalories')} />
          )}
        </FormField>

        <div className="grid grid-cols-3 gap-3">
          {MACRO_KEYS.map((key) => (
            <FormField
              key={key}
              id={`nutrition-${key}`}
              label={t(`plans:nutrition.macros.${key}`)}
              error={errors.targetMacros?.[key]?.message}
            >
              {(aria) => (
                <Input
                  {...aria}
                  type="number"
                  inputMode="numeric"
                  {...register(`targetMacros.${key}`)}
                />
              )}
            </FormField>
          ))}
        </div>

        <FormField
          id="nutrition-water"
          label={t('plans:nutrition.targetWater')}
          error={errors.targetWater?.message}
        >
          {(aria) => (
            <Input {...aria} type="number" inputMode="decimal" {...register('targetWater')} />
          )}
        </FormField>

        <div className="grid gap-3">
          <p className="text-sm font-medium">{t('plans:nutrition.meals')}</p>

          <SortableListEditor
            rows={fields}
            rowLabel={(index) => t('plans:nutrition.mealRow', { index: formatNumber(index + 1) })}
            removeAriaLabel={(index) =>
              t('plans:nutrition.removeMeal', { index: formatNumber(index + 1) })
            }
            onReorder={move}
            onRemove={remove}
            onAdd={() => append(createMeal())}
            addLabel={t('plans:nutrition.addMeal')}
            canRemove={() => fields.length > 1}
          >
            {(_, index) => (
              <NutritionMealFields index={index} register={register} errors={errors} />
            )}
          </SortableListEditor>
        </div>

        <FormField id="nutrition-notes" label={t('plans:common.notes')}>
          {(aria) => <Textarea {...aria} {...register('notes')} />}
        </FormField>

        <FormSubmitButton
          label={submitLabel}
          isSubmitting={isSubmitting}
          error={error}
          disabled={submitDisabled}
        />
      </form>
    </FormProvider>
  )
}
