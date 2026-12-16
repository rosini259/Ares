import type { ReactElement } from 'react'
import { Badge } from '@/components/ui/badge'
import type { Coach } from '@/data/types'

interface SubscriptionTierSectionProps {
  tier: Coach['subscriptionTier']
}

export function SubscriptionTierSection({ tier }: SubscriptionTierSectionProps): ReactElement {
  return (
    <section aria-labelledby="settings-subscription-heading">
      <h2 id="settings-subscription-heading" className="font-heading mb-3 text-lg font-semibold">
        Subscription
      </h2>
      <div className="bg-card grid gap-2 rounded-md border p-4">
        <p className="text-sm font-medium">Your plan</p>
        <Badge variant="secondary" className="w-fit capitalize">
          {tier}
        </Badge>
        <p className="text-muted-foreground text-sm">
          Changing your tier and billing are not available yet.
        </p>
      </div>
    </section>
  )
}
