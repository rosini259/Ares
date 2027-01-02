import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import type { PlanContent, PlanType } from '@/data/types'
import { useCoach } from '@/hooks/useCoach'
import { PlanContentForm } from '@/features/plan-editing/components/PlanContentForm'
import { planTitleSchema, type PlanTitleValues } from '@/lib/validation/plan'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useCreatePlanTemplate } from '../hooks/useCreatePlanTemplate'
import { PlanMetaFields } from '@/features/plan-editing/components/PlanMetaFields'
import { PlanTypePicker } from './PlanTypePicker'

export function NewPlanDialog() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<PlanType>('workout')
  const [subType, setSubType] = useState<string | null>(null)
  const [subSubType, setSubSubType] = useState<string | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const { data: coach } = useCoach()
  const createTemplate = useCreatePlanTemplate()
  const push = useActionToastStore((s) => s.push)

  const [contentDirty, setContentDirty] = useState(false)

  const {
    register,
    trigger,
    getValues,
    reset,
    formState: { errors, isDirty },
  } = useForm<PlanTitleValues>({
    resolver: zodResolver(planTitleSchema),
    defaultValues: { title: '' },
  })

  const hasChanges =
    isDirty ||
    contentDirty ||
    subType !== null ||
    subSubType !== null ||
    tags.length > 0 ||
    type !== 'workout'

  function resetState() {
    reset()
    setType('workout')
    setSubType(null)
    setSubSubType(null)
    setTags([])
    setContentDirty(false)
  }

  async function handleCreate(content: PlanContent): Promise<void> {
    const titleIsValid = await trigger('title')
    if (!titleIsValid || !coach) {
      return
    }
    createTemplate.mutate(
      {
        coachId: coach.id,
        type,
        title: getValues('title').trim(),
        subType,
        subSubType,
        tags,
        content,
      },
      {
        onSuccess: () => {
          push(t('plans:common.createdToast'))
          setOpen(false)
          resetState()
        },
      },
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) {
          resetState()
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
          {t('plans:newPlan.trigger')}
        </Button>
      </DialogTrigger>
      <DialogContent className="dialog-scroll-body">
        <DialogHeader>
          <DialogTitle>{t('plans:newPlan.title')}</DialogTitle>
          <DialogDescription>{t('plans:newPlan.description')}</DialogDescription>
        </DialogHeader>
        {coach ? (
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="plan-title">{t('plans:common.titleLabel')}</Label>
              <Input
                id="plan-title"
                aria-invalid={errors.title ? true : undefined}
                aria-describedby={errors.title ? 'plan-title-error' : undefined}
                {...register('title')}
              />
              {errors.title && (
                <p id="plan-title-error" role="alert" className="text-destructive-text text-xs">
                  {errors.title.message}
                </p>
              )}
            </div>
            <div className="grid gap-1.5">
              <Label>{t('plans:common.planTypeLabel')}</Label>
              <PlanTypePicker
                value={type}
                onChange={(nextType) => {
                  setType(nextType)
                  setSubType(null)
                  setSubSubType(null)
                  setTags([])
                }}
              />
            </div>
            <PlanMetaFields
              type={type}
              subType={subType}
              onSubTypeChange={setSubType}
              subSubType={subSubType}
              onSubSubTypeChange={setSubSubType}
              tags={tags}
              onTagsChange={setTags}
            />
            <PlanContentForm
              key={type}
              type={type}
              submitLabel={t('plans:newPlan.submit')}
              isSubmitting={createTemplate.isPending}
              error={createTemplate.isError ? t('plans:newPlan.error') : null}
              onSubmit={handleCreate}
              submitDisabled={!hasChanges}
              onDirtyChange={setContentDirty}
            />
          </div>
        ) : (
          <Skeleton className="h-48" />
        )}
      </DialogContent>
    </Dialog>
  )
}
