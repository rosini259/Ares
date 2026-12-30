import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Plan, PlanContent, Result } from '@/data/types'
import { PlanContentForm } from '@/features/plan-editing/components/PlanContentForm'
import { PlanMetaFields } from '@/features/plan-editing/components/PlanMetaFields'
import { useUpdatePlan } from '@/features/plans/hooks/useUpdatePlan'
import { planTitleSchema, type PlanTitleValues } from '@/lib/validation/plan'
import { normalizeOptionalString } from '@/lib/utils'
import { useActionToastStore } from '@/stores/actionToastStore'

export type PlanEditMode = 'template' | 'assigned'

interface EditPlanDialogProps {
  plan: Plan | null
  open: boolean
  onClose: () => void
  mode: PlanEditMode
}

const COPY: Record<PlanEditMode, { description: string }> = {
  template: {
    description:
      'Updates this plan. Any plans already assigned to clients are copies and are unaffected.',
  },
  assigned: {
    description: 'Saves your changes to this plan.',
  },
}

export function EditPlanDialog({ plan, open, onClose, mode }: EditPlanDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          onClose()
        }
      }}
    >
      <DialogContent className="dialog-scroll-body">
        {open && plan && <EditPlanForm key={plan.id} plan={plan} mode={mode} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

interface EditPlanFormProps {
  plan: Plan
  mode: PlanEditMode
  onClose: () => void
}

function EditPlanForm({ plan, mode, onClose }: EditPlanFormProps) {
  const updatePlan = useUpdatePlan()
  const push = useActionToastStore((s) => s.push)
  const copy = COPY[mode]
  const [subType, setSubType] = useState<string | null>(plan.subType)
  const [subSubType, setSubSubType] = useState<string | null>(plan.subSubType)
  const [tags, setTags] = useState<string[]>(plan.tags)
  const [contentDirty, setContentDirty] = useState(false)

  const {
    register,
    trigger,
    getValues,
    control,
    formState: { errors },
  } = useForm<PlanTitleValues>({
    resolver: zodResolver(planTitleSchema),
    defaultValues: { title: plan.title },
  })
  const title = useWatch({ control, name: 'title' })

  const titleChanged = title !== plan.title
  const subTypeChanged = subType !== plan.subType
  const subSubTypeChanged =
    normalizeOptionalString(subSubType) !== normalizeOptionalString(plan.subSubType)
  const tagsChanged =
    tags.length !== plan.tags.length || tags.some((tag, index) => tag !== plan.tags[index])
  const hasChanges =
    titleChanged || subTypeChanged || subSubTypeChanged || tagsChanged || contentDirty

  async function handleSubmitContent(content: PlanContent): Promise<void> {
    const titleIsValid = await trigger('title')
    if (!titleIsValid) {
      return
    }
    const onSuccess = (result: Result<Plan, string>) => {
      if (!result.success) {
        push('This plan no longer exists')
        onClose()
        return
      }
      push('Plan updated')
      onClose()
    }
    updatePlan.mutate(
      {
        planId: plan.id,
        clientId: plan.clientId,
        coachId: plan.coachId,
        title: getValues('title').trim(),
        subType,
        subSubType,
        tags,
        content,
      },
      { onSuccess },
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Edit {plan.title}</DialogTitle>
        <DialogDescription>{copy.description}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="edit-plan-title">Title</Label>
          <Input
            id="edit-plan-title"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'edit-plan-title-error' : undefined}
            {...register('title')}
          />
          {errors.title && (
            <p id="edit-plan-title-error" role="alert" className="text-destructive-text text-xs">
              {errors.title.message}
            </p>
          )}
        </div>
        <PlanMetaFields
          type={plan.type}
          subType={subType}
          onSubTypeChange={setSubType}
          subSubType={subSubType}
          onSubSubTypeChange={setSubSubType}
          tags={tags}
          onTagsChange={setTags}
        />
        <PlanContentForm
          key={plan.id}
          type={plan.type}
          initialContent={plan.content}
          submitLabel="Save changes"
          isSubmitting={updatePlan.isPending}
          error={
            updatePlan.isError ? 'Something went wrong updating the plan. Please try again.' : null
          }
          onSubmit={handleSubmitContent}
          submitDisabled={!hasChanges}
          onDirtyChange={setContentDirty}
        />
      </div>
    </>
  )
}
