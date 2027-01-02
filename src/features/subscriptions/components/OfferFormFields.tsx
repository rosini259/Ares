import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { SubscriptionOfferValues } from '@/lib/validation/subscription'

interface OfferFormFieldsProps {
  register: UseFormRegister<SubscriptionOfferValues>
  errors: FieldErrors<SubscriptionOfferValues>
  titleId: string
  durationId: string
  priceId: string
  descriptionId: string
}

export function OfferFormFields({
  register,
  errors,
  titleId,
  durationId,
  priceId,
  descriptionId,
}: OfferFormFieldsProps) {
  const { t } = useTranslation()
  return (
    <>
      <div className="grid gap-1.5">
        <Label htmlFor={titleId}>{t('subscriptions:fields.title')}</Label>
        <Input
          id={titleId}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? `${titleId}-error` : undefined}
          {...register('title')}
        />
        {errors.title ? (
          <p id={`${titleId}-error`} role="alert" className="text-destructive-text text-xs">
            {errors.title.message}
          </p>
        ) : null}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={durationId}>{t('subscriptions:fields.duration')}</Label>
        <Input
          id={durationId}
          type="number"
          min={1}
          aria-invalid={errors.durationDays ? true : undefined}
          aria-describedby={errors.durationDays ? `${durationId}-error` : undefined}
          {...register('durationDays', { valueAsNumber: true })}
        />
        {errors.durationDays ? (
          <p id={`${durationId}-error`} role="alert" className="text-destructive-text text-xs">
            {errors.durationDays.message}
          </p>
        ) : null}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={priceId}>{t('subscriptions:fields.price')}</Label>
        <Input
          id={priceId}
          type="number"
          min={0}
          step={1}
          aria-invalid={errors.price ? true : undefined}
          aria-describedby={errors.price ? `${priceId}-error` : undefined}
          {...register('price', { valueAsNumber: true })}
        />
        {errors.price ? (
          <p id={`${priceId}-error`} role="alert" className="text-destructive-text text-xs">
            {errors.price.message}
          </p>
        ) : null}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={descriptionId}>{t('subscriptions:fields.description')}</Label>
        <Textarea
          id={descriptionId}
          rows={3}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={errors.description ? `${descriptionId}-error` : undefined}
          {...register('description')}
        />
        {errors.description ? (
          <p id={`${descriptionId}-error`} role="alert" className="text-destructive-text text-xs">
            {errors.description.message}
          </p>
        ) : null}
      </div>
    </>
  )
}
