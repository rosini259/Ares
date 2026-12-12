import type { ReactElement, ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export interface FieldAriaProps {
  id: string
  'aria-invalid': boolean | undefined
  'aria-describedby': string | undefined
}

interface FormFieldProps {
  id: string
  label: string
  error?: string
  srOnlyLabel?: boolean
  className?: string
  children: (aria: FieldAriaProps) => ReactNode
}

export function FormField({
  id,
  label,
  error,
  srOnlyLabel,
  className,
  children,
}: FormFieldProps): ReactElement {
  return (
    <div className={cn('grid gap-1.5', className)}>
      <Label htmlFor={id} className={srOnlyLabel ? 'sr-only' : undefined}>
        {label}
      </Label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? `${id}-error` : undefined,
      })}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-destructive-text text-xs">
          {error}
        </p>
      )}
    </div>
  )
}
