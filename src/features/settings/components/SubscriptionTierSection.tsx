import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import type { Coach } from '@/data/types'
import { tierLabel } from '@/lib/presetLabels'

interface SubscriptionTierSectionProps {
  tier: Coach['subscriptionTier']
}

export function SubscriptionTierSection({ tier }: SubscriptionTierSectionProps) {
  const { t } = useTranslation()
  return (
    <section aria-labelledby="settings-subscription-heading">
      <h2 id="settings-subscription-heading" className="font-heading mb-3 text-lg font-semibold">
        {t('settings:subscription.heading')}
      </h2>
      <div className="bg-card grid gap-2 rounded-md border p-4">
        <p className="text-sm font-medium">{t('settings:subscription.yourPlan')}</p>
        <Badge variant="secondary" className="w-fit capitalize">
          {tierLabel(t, tier)}
        </Badge>
        <p className="text-muted-foreground text-sm">{t('settings:subscription.note')}</p>
      </div>
    </section>
  )
}
