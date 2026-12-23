import type { ReactElement } from 'react'
import { IntentLink } from '@/components/shared/IntentLink'
import { PageContainer } from '@/components/layout/PageContainer'
import { Button } from '@/components/ui/button'

export interface RouteErrorProps {
  error?: Error
  reset?: () => void
}

export function RouteError({ reset }: RouteErrorProps): ReactElement {
  return (
    <PageContainer
      title="error"
      description="The page could not be shown. Try again, or return to the home page."
      focusOnMount
    >
      <div className="flex flex-wrap gap-2">
        {reset ? (
          <Button type="button" onClick={reset}>
            Try again
          </Button>
        ) : null}
        <Button asChild variant="outline">
          <IntentLink to="/">Go to Home</IntentLink>
        </Button>
      </div>
    </PageContainer>
  )
}
