import { useTranslation } from 'react-i18next'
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

export function ReactivateClientDialog({ client, onClose }: ReactivateClientDialogProps) {
  const { t } = useTranslation()
  const reactivateClient = useReactivateClient()
  const push = useActionToastStore((s) => s.push)

  async function handleReactivate() {
    if (!client) {
      return
    }
    await reactivateClient.mutateAsync(client.id)
    push(t('clients:reactivate.toast', { name: client.name }))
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
          <DialogTitle>{t('clients:reactivate.title', { name: client?.name ?? '' })}</DialogTitle>
          <DialogDescription>
            {t('clients:reactivate.description', { name: client?.name ?? '' })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {t('common:cancel')}
            </Button>
          </DialogClose>
          <Button type="button" onClick={handleReactivate} disabled={reactivateClient.isPending}>
            {t('clients:reactivate.action')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
