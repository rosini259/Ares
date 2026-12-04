import type { ReactElement } from 'react'
import { useEffect, useState } from 'react'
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

export function EditClientTagsDialog({
  client,
  open,
  onClose,
}: EditClientTagsDialogProps): ReactElement | null {
  const [tags, setTags] = useState<string[]>(client?.tags ?? [])
  const updateTags = useUpdateClientTags()
  const push = useActionToastStore((s) => s.push)

  useEffect(() => {
    if (client) setTags(client.tags)
  }, [client])

  if (!client) {
    return null
  }

  const currentClient: Client = client
  const initial = currentClient.tags

  // more robust unordered compare for hasChanges when order may differ but content same
  const sortedCurrent = [...tags].sort().join(',')
  const sortedInitial = [...initial].sort().join(',')
  const dirty = sortedCurrent !== sortedInitial

  function handleSave(): void {
    updateTags.mutate(
      { clientId: currentClient.id, tags },
      {
        onSuccess: (result) => {
          if (!result.success) {
            push('This client no longer exists')
            onClose()
            return
          }
          push('Tags updated')
          onClose()
        },
      },
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit tags for {currentClient.name}</DialogTitle>
          <DialogDescription>Select or add tags for this client.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <TagPicker coachId={currentClient.coachId} value={tags} onChange={setTags} />
          <Button type="button" onClick={handleSave} disabled={!dirty || updateTags.isPending}>
            {updateTags.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
