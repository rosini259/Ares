import { useTranslation } from 'react-i18next'
import { IntentLink } from '@/components/shared/IntentLink'
import { PageContainer } from '@/components/layout/PageContainer'
import { Button } from '@/components/ui/button'

export interface RouteErrorProps {
  error?: Error
  reset?: () => void
}

export function RouteError({ reset }: RouteErrorProps) {
  const { t } = useTranslation()
  return (
    <PageContainer title="error" description={t('common:routeError.description')} focusOnMount>
      <div className="flex flex-wrap gap-2">
        {reset ? (
          <Button type="button" onClick={reset}>
            {t('common:tryAgain')}
          </Button>
        ) : null}
        <Button asChild variant="outline">
          <IntentLink to="/">{t('common:goHome')}</IntentLink>
        </Button>
      </div>
    </PageContainer>
  )
}
