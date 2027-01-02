import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Client } from '@/data/types'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useUpdateClientTags } from '../hooks/useUpdateClientTags'
import { TagPicker } from './TagPicker'

interface EditClientTagsDialogProps {
  client: Client | null
  open: boolean
  onClose: () => void
}

export function EditClientTagsDialog({ client, open, onClose }: EditClientTagsDialogProps) {
  if (!client) {
    return null
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogContent>
        {open && <EditClientTagsForm key={client.id} client={client} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

interface EditClientTagsFormProps {
  client: Client
  onClose: () => void
}

function EditClientTagsForm({ client, onClose }: EditClientTagsFormProps) {
  const { t } = useTranslation()
  const [tags, setTags] = useState<string[]>(client.tags)
  const updateTags = useUpdateClientTags()
  const push = useActionToastStore((s) => s.push)
  const initial = client.tags

  const sortedCurrent = [...tags].sort().join(',')
  const sortedInitial = [...initial].sort().join(',')
  const dirty = sortedCurrent !== sortedInitial

  function handleSave(): void {
    updateTags.mutate(
      { clientId: client.id, tags },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push(t('clients:tags.missing'))
            onClose()
            return
          }
          push(t('clients:tags.updated'))
          onClose()
        },
      },
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t('clients:tags.editTitle', { name: client.name })}</DialogTitle>
        <DialogDescription>{t('clients:tags.editDescription')}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4">
        <TagPicker coachId={client.coachId} value={tags} onChange={setTags} />
        <Button type="button" onClick={handleSave} disabled={!dirty || updateTags.isPending}>
          {updateTags.isPending ? t('clients:tags.saving') : t('clients:tags.save')}
        </Button>
      </div>
    </>
  )
}
