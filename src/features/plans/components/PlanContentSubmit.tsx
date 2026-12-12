import type { ReactElement } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PlanContentSubmitProps {
  submitLabel: string
  isSubmitting: boolean
  error: string | null
  disabled?: boolean
}

export function PlanContentSubmit({
  submitLabel,
  isSubmitting,
  error,
  disabled,
}: PlanContentSubmitProps): ReactElement {
  return (
    <>
      {error && (
        <p role="alert" className="text-destructive-text text-sm">
          {error}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting || disabled}>
        {isSubmitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" strokeWidth={1.5} />
        )}
        {submitLabel}
      </Button>
    </>
  )
}
