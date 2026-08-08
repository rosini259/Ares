import type { ReactElement } from 'react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { Client } from '@/data/types'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useArchiveClient } from '../hooks/useArchiveClient'

interface ArchiveClientDialogProps {
  client: Client | null
  onClose: () => void
}

export function ArchiveClientDialog({ client, onClose }: ArchiveClientDialogProps): ReactElement {
  const archiveClient = useArchiveClient()
  const push = useActionToastStore((s) => s.push)

  async function handleArchive() {
    if (!client) {
      return
    }
    await archiveClient.mutateAsync(client.id)
    push(`${client.name} archived`)
    onClose()
  }

  return (
    <Dialog
      open={client !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Archive {client?.name}?</DialogTitle>
          <DialogDescription>
            Archived clients are hidden from the active list but all their data is kept.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            onClick={handleArchive}
            disabled={archiveClient.isPending}
          >
            Archive
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
