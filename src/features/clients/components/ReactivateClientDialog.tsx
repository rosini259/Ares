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
import { useReactivateClient } from '../hooks/useReactivateClient'

interface ReactivateClientDialogProps {
  client: Client | null
  onClose: () => void
}

export function ReactivateClientDialog({
  client,
  onClose,
}: ReactivateClientDialogProps): ReactElement {
  const reactivateClient = useReactivateClient()
  const push = useActionToastStore((s) => s.push)

  async function handleReactivate() {
    if (!client) {
      return
    }
    await reactivateClient.mutateAsync(client.id)
    push(`${client.name} reactivated`)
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
          <DialogTitle>Reactivate {client?.name}?</DialogTitle>
          <DialogDescription>
            Restores {client?.name} to the active client list. All their data is kept.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" onClick={handleReactivate} disabled={reactivateClient.isPending}>
            Reactivate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
