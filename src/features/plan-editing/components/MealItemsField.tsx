import { useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { NutritionFormValues } from './nutritionFormModel'

interface MealItemsFieldProps {
  mealIndex: number
}

export function MealItemsField({ mealIndex }: MealItemsFieldProps) {
  const {
    register,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<NutritionFormValues>()
  const items = useWatch({ name: `meals.${mealIndex}.items` }) ?? []
  const [rowIds, setRowIds] = useState<string[]>(() =>
    Array.from({ length: getValues(`meals.${mealIndex}.items`).length }, () => crypto.randomUUID()),
  )

  function addItem() {
    setValue(`meals.${mealIndex}.items`, [...getValues(`meals.${mealIndex}.items`), ''])
    setRowIds((current) => [...current, crypto.randomUUID()])
  }

  function removeItem(itemIndex: number) {
    const current = getValues(`meals.${mealIndex}.items`)
    if (current.length <= 1) {
      return
    }
    setValue(
      `meals.${mealIndex}.items`,
      current.filter((_, index) => index !== itemIndex),
    )
    setRowIds((ids) => ids.filter((_, index) => index !== itemIndex))
  }

  return (
    <div className="grid gap-2">
      <p className="text-muted-foreground text-sm">Food items</p>
      {Array.from({ length: items.length }).map((_, itemIndex) => {
        const itemError = errors.meals?.[mealIndex]?.items?.[itemIndex]?.message
        return (
          <div key={rowIds[itemIndex]} className="flex items-start gap-2">
            <div className="grid flex-1 gap-1.5">
              <Label htmlFor={`nutrition-meal-${mealIndex}-item-${itemIndex}`} className="sr-only">
                Meal {mealIndex + 1} food item {itemIndex + 1}
              </Label>
              <Input
                id={`nutrition-meal-${mealIndex}-item-${itemIndex}`}
                placeholder="e.g. 2 eggs"
                aria-invalid={itemError ? true : undefined}
                aria-describedby={
                  itemError ? `nutrition-meal-${mealIndex}-item-${itemIndex}-error` : undefined
                }
                {...register(`meals.${mealIndex}.items.${itemIndex}`)}
              />
              {itemError && (
                <p
                  id={`nutrition-meal-${mealIndex}-item-${itemIndex}-error`}
                  role="alert"
                  className="text-destructive-text text-xs"
                >
                  {itemError}
                </p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => removeItem(itemIndex)}
              disabled={items.length <= 1}
              aria-label={`Remove food item ${itemIndex + 1}`}
              className="mt-1"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            </Button>
          </div>
        )
      })}
      <Button type="button" variant="outline" size="sm" className="w-fit" onClick={addItem}>
        <Plus className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
        Add food item
      </Button>
    </div>
  )
}
