import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactElement } from 'react'
import { useEffect, useRef } from 'react'
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/shared/FormField'
import { SortableListEditor } from '@/features/plans/components/SortableListEditor'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { PlanContent } from '@/data/types'
import { isContentEqual } from '@/lib/utils'
import { nutritionContentSchema } from '@/lib/validation/plan'
import { MealItemsField } from './MealItemsField'
import { PlanContentSubmit } from './PlanContentSubmit'

export type NutritionFormInput = z.input<typeof nutritionContentSchema>
export type NutritionFormValues = z.infer<typeof nutritionContentSchema>

const defaultValues: NutritionFormInput = {
  targetCalories: 2000,
  targetMacros: { protein: 150, carbs: 200, fat: 70 },
  targetWater: 3,
  meals: [{ name: '', items: [''], calories: 0, macros: { protein: 0, carbs: 0, fat: 0 } }],
  notes: '',
}

const MACRO_LABELS = [
  { key: 'protein', label: 'Protein (g)', short: 'Protein' },
  { key: 'carbs', label: 'Carbs (g)', short: 'Carbs' },
  { key: 'fat', label: 'Fat (g)', short: 'Fat' },
] as const

type MacroKey = (typeof MACRO_LABELS)[number]['key']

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
}: NutritionContentFormProps): ReactElement {
  const parsedInitial = nutritionContentSchema.safeParse(initialContent)
  const form = useForm<NutritionFormInput, any, NutritionFormValues>({
    resolver: zodResolver(nutritionContentSchema),
    defaultValues: parsedInitial.success ? parsedInitial.data : defaultValues,
  })
  const { register, control, handleSubmit, formState } = form
  const { errors } = formState
  const { fields, append, remove, move } = useFieldArray({ control, name: 'meals' })
  const watchedContent = useWatch({ control })
  const initialContentRef = useRef<unknown>(
    parsedInitial.success ? parsedInitial.data : defaultValues,
  )

  useEffect(() => {
    onDirtyChange?.(!isContentEqual(watchedContent, initialContentRef.current))
  }, [watchedContent, onDirtyChange])

  function macroError(index: number, macro: MacroKey) {
    return errors.meals?.[index]?.macros?.[macro]?.message
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <FormField
          id="nutrition-calories"
          label="Target calories"
          error={errors.targetCalories?.message}
        >
          {(aria) => (
            <Input {...aria} type="number" inputMode="numeric" {...register('targetCalories')} />
          )}
        </FormField>

        <div className="grid grid-cols-3 gap-3">
          {MACRO_LABELS.map(({ key, label }) => (
            <FormField
              key={key}
              id={`nutrition-${key}`}
              label={label}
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
          label="Target water (L)"
          error={errors.targetWater?.message}
        >
          {(aria) => (
            <Input {...aria} type="number" inputMode="decimal" {...register('targetWater')} />
          )}
        </FormField>

        <div className="grid gap-3">
          <p className="text-sm font-medium">Meals</p>

          <SortableListEditor
            rows={fields}
            rowLabel={(index) => `Meal ${index + 1}`}
            removeAriaLabel={(index) => `Remove meal ${index + 1}`}
            onReorder={move}
            onRemove={remove}
            onAdd={() =>
              append({
                name: '',
                items: [''],
                calories: 0,
                macros: { protein: 0, carbs: 0, fat: 0 },
              })
            }
            addLabel="Add meal"
            canRemove={() => fields.length > 1}
          >
            {(_, index) => (
              <div className="grid gap-3">
                <FormField
                  id={`nutrition-meal-${index}-name`}
                  label="Meal name"
                  error={errors.meals?.[index]?.name?.message}
                >
                  {(aria) => (
                    <Input
                      {...aria}
                      placeholder="e.g. Breakfast"
                      {...register(`meals.${index}.name`)}
                    />
                  )}
                </FormField>

                <MealItemsField mealIndex={index} />

                <div className="grid grid-cols-4 gap-2">
                  <FormField
                    id={`nutrition-meal-${index}-calories`}
                    label="Kcal"
                    error={errors.meals?.[index]?.calories?.message}
                  >
                    {(aria) => (
                      <Input
                        {...aria}
                        type="number"
                        inputMode="numeric"
                        {...register(`meals.${index}.calories`)}
                      />
                    )}
                  </FormField>
                  {MACRO_LABELS.map(({ key, short }) => (
                    <FormField
                      key={key}
                      id={`nutrition-meal-${index}-${key}`}
                      label={short}
                      error={macroError(index, key)}
                    >
                      {(aria) => (
                        <Input
                          {...aria}
                          type="number"
                          inputMode="numeric"
                          {...register(`meals.${index}.macros.${key}`)}
                        />
                      )}
                    </FormField>
                  ))}
                </div>
              </div>
            )}
          </SortableListEditor>
        </div>

        <FormField id="nutrition-notes" label="Notes">
          {(aria) => <Textarea {...aria} {...register('notes')} />}
        </FormField>

        <PlanContentSubmit
          submitLabel={submitLabel}
          isSubmitting={isSubmitting}
          error={error}
          disabled={submitDisabled}
        />
      </form>
    </FormProvider>
  )
}
