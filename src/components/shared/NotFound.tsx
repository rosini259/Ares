import type { ReactElement } from 'react'
import { IntentLink } from '@/components/shared/IntentLink'
import { PageContainer } from '@/components/layout/PageContainer'
import { Button } from '@/components/ui/button'

export function NotFound(): ReactElement {
  return (
    <PageContainer
      title="not-found"
      description="The page you are looking for does not exist or has moved."
      focusOnMount
    >
      <Button asChild variant="outline">
        <IntentLink to="/">Go to Home</IntentLink>
      </Button>
    </PageContainer>
  )
}
