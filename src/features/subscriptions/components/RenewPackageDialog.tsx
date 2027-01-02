import { useState } from 'react'
import i18next from 'i18next'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { formatDateOnly } from '@/lib/utils'
import { useActionToastStore } from '@/stores/actionToastStore'
import { useRenewClientPackage } from '../hooks/useRenewClientPackage'

const renewSchema = z.object({
  newExpiryDate: z
    .string()
    .trim()
    .min(1, { error: () => i18next.t('subscriptions:renew.expiryRequired') }),
})

interface RenewPackageDialogProps {
  clientId: string
  clientName: string
  open: boolean
  onClose: () => void
}

export function RenewPackageDialog({
  clientId,
  clientName,
  open,
  onClose,
}: RenewPackageDialogProps) {
  const { t } = useTranslation()
  const [newExpiryDate, setNewExpiryDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const renewPackage = useRenewClientPackage()
  const push = useActionToastStore((s) => s.push)

  function handleClose(nextOpen: boolean): void {
    if (!nextOpen) {
      setError(null)
      onClose()
    }
  }

  async function handleSubmit(): Promise<void> {
    const parsed = renewSchema.safeParse({ newExpiryDate })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t('subscriptions:renew.invalidDate'))
      return
    }
    const expiryIso = new Date(`${parsed.data.newExpiryDate}T00:00:00`).toISOString()
    if (Number.isNaN(new Date(expiryIso).getTime())) {
      setError(t('subscriptions:renew.enterValidDate'))
      return
    }
    if (new Date(expiryIso).getTime() <= Date.now()) {
      setError(t('subscriptions:renew.mustBeFuture'))
      return
    }
    setError(null)
    const result = await renewPackage.mutateAsync({ clientId, newExpiryDate: expiryIso })
    if (!result.success) {
      setError(
        result.reason === 'client_not_found'
          ? t('subscriptions:renew.clientNotFound')
          : t('subscriptions:renew.packageNotFound'),
      )
      return
    }
    push(t('subscriptions:renew.renewedToast', { name: clientName }))
    setNewExpiryDate('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('subscriptions:renew.title', { name: clientName })}</DialogTitle>
          <DialogDescription>{t('subscriptions:renew.description')}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="renew-expiry">{t('subscriptions:renew.label')}</Label>
          <DatePicker
            id="renew-expiry"
            value={newExpiryDate}
            onChange={(value) => {
              setNewExpiryDate(value)
              setError(null)
            }}
            ariaInvalid={error !== null}
            ariaDescribedBy={error ? 'renew-expiry-error' : undefined}
            minDate={formatDateOnly(new Date().toISOString())}
          />
          {error ? (
            <p id="renew-expiry-error" className="text-destructive-text text-xs">
              {error}
            </p>
          ) : null}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {t('common:cancel')}
            </Button>
          </DialogClose>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={!newExpiryDate || renewPackage.isPending}
          >
            {renewPackage.isPending
              ? t('subscriptions:renew.renewing')
              : t('subscriptions:renew.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
