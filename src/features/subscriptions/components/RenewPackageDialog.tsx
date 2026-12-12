import type { ReactElement } from 'react'
import { useState } from 'react'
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
import { useActionToastStore } from '@/stores/actionToastStore'
import { useRenewClientPackage } from '../hooks/useRenewClientPackage'

const renewSchema = z.object({
  newExpiryDate: z.string().trim().min(1, 'Expiry date is required'),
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
}: RenewPackageDialogProps): ReactElement {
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
      setError(parsed.error.issues[0]?.message ?? 'Invalid date')
      return
    }
    const expiryIso = new Date(`${parsed.data.newExpiryDate}T00:00:00`).toISOString()
    if (Number.isNaN(new Date(expiryIso).getTime())) {
      setError('Enter a valid date')
      return
    }
    if (new Date(expiryIso).getTime() <= Date.now()) {
      setError('Expiry must be in the future')
      return
    }
    setError(null)
    const result = await renewPackage.mutateAsync({ clientId, newExpiryDate: expiryIso })
    if (!result.success) {
      setError(result.reason === 'client_not_found' ? 'Client not found' : 'Package not found')
      return
    }
    push(`${clientName} package renewed`)
    setNewExpiryDate('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Renew package for {clientName}</DialogTitle>
          <DialogDescription>
            Set a new expiry date. This will reactivate the client if archived.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="renew-expiry">New expiry date</Label>
          <DatePicker
            id="renew-expiry"
            value={newExpiryDate}
            onChange={(value) => {
              setNewExpiryDate(value)
              setError(null)
            }}
            ariaInvalid={error !== null}
            ariaDescribedBy={error ? 'renew-expiry-error' : undefined}
            minDate={new Date().toISOString().slice(0, 10)}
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
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={!newExpiryDate || renewPackage.isPending}
          >
            {renewPackage.isPending ? 'Renewing…' : 'Renew package'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
