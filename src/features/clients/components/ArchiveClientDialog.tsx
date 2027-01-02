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
import { useArchiveClient } from '../hooks/useArchiveClient'

interface ArchiveClientDialogProps {
  client: Client | null
  onClose: () => void
}

export function ArchiveClientDialog({ client, onClose }: ArchiveClientDialogProps) {
  const { t } = useTranslation()
  const archiveClient = useArchiveClient()
  const push = useActionToastStore((s) => s.push)

  async function handleArchive() {
    if (!client) {
      return
    }
    await archiveClient.mutateAsync(client.id)
    push(t('clients:archive.toast', { name: client.name }))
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
          <DialogTitle>{t('clients:archive.title', { name: client?.name ?? '' })}</DialogTitle>
          <DialogDescription>{t('clients:archive.description')}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {t('common:cancel')}
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            onClick={handleArchive}
            disabled={archiveClient.isPending}
          >
            {t('clients:archive.action')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
