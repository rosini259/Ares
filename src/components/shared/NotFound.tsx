import { useTranslation } from 'react-i18next'
import { IntentLink } from '@/components/shared/IntentLink'
import { PageContainer } from '@/components/layout/PageContainer'
import { Button } from '@/components/ui/button'

export function NotFound() {
  const { t } = useTranslation()
  return (
    <PageContainer title="not-found" description={t('common:notFound.description')} focusOnMount>
      <Button asChild variant="outline">
        <IntentLink to="/">{t('common:goHome')}</IntentLink>
      </Button>
    </PageContainer>
  )
}
