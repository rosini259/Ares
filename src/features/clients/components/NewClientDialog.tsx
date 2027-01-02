import { useState } from 'react'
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
import { Skeleton } from '@/components/ui/skeleton'
import { useCoach } from '@/hooks/useCoach'
import type { ClientFormValues } from '@/lib/validation/client'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useCreateClient } from '../hooks/useCreateClient'
import { NewClientForm } from './NewClientForm'

export function NewClientDialog() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const { data: coach } = useCoach()
  const createClient = useCreateClient()
  const push = useActionToastStore((s) => s.push)

  async function handleSubmit(values: ClientFormValues) {
    await createClient.mutateAsync(values)
    push(t('clients:newClient.created'))
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
          {t('clients:newClient.add')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('clients:newClient.title')}</DialogTitle>
          <DialogDescription>{t('clients:newClient.description')}</DialogDescription>
        </DialogHeader>
        {coach ? (
          <NewClientForm
            coachId={coach.id}
            isSubmitting={createClient.isPending}
            error={createClient.isError ? t('clients:newClient.formError') : null}
            onSubmit={handleSubmit}
          />
        ) : (
          <Skeleton className="h-48" />
        )}
      </DialogContent>
    </Dialog>
  )
}
