import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { PageContainer } from '@/components/layout/PageContainer'
import { QueryErrorState } from '@/components/shared/QueryErrorState'
import { retryFailedQueries } from '@/lib/queryRetry'
import { Button } from '@/components/ui/button'
import { SegmentedControl } from '@/components/ui/segmented'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { useClient } from '@/features/clients/hooks/useClient'
import { CheckInsSection } from '@/features/client-page/components/CheckInsSection'
import { ClientInfoCard } from '@/features/client-page/components/ClientInfoCard'
import { ClientNotesSection } from '@/features/client-page/components/ClientNotesSection'
import { ClientOverviewSection } from '@/features/client-page/components/ClientOverviewSection'
import { ClientPlansSection } from '@/features/client-page/components/ClientPlansSection'
import { ClientProgressSection } from '@/features/client-page/components/ClientProgressSection'
import { ClientPackageCard } from '@/features/subscriptions/components/ClientPackageCard'
import { useCoach } from '@/hooks/useCoach'

const clientIdSchema = z.uuid()

const SECTION_VALUES = ['overview', 'progress', 'checkins', 'plans', 'notes'] as const

type SectionValue = (typeof SECTION_VALUES)[number]

function isSectionValue(value: string): value is SectionValue {
  return SECTION_VALUES.some((option) => option === value)
}

function ClientNotFound() {
  const { t } = useTranslation()
  return (
    <PageContainer title="client-detail" description={t('clientPage:notFound.description')}>
      <p className="text-muted-foreground text-sm">{t('clientPage:notFound.body')}</p>
    </PageContainer>
  )
}

function ClientPageContent({ clientId }: { clientId: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const coachQuery = useCoach()
  const clientQuery = useClient(clientId)
  const [section, setSection] = useState<SectionValue>('overview')

  if (coachQuery.isPending || clientQuery.isPending) {
    return (
      <PageContainer title="client-detail" description={t('clientPage:loadingDescription')}>
        <Skeleton className="h-24 w-full" />
      </PageContainer>
    )
  }

  if (coachQuery.isError || clientQuery.isError) {
    return (
      <PageContainer title="client-detail" description={t('clientPage:loadErrorDescription')}>
        <QueryErrorState
          message={t('clientPage:loadError')}
          onRetry={() => retryFailedQueries(coachQuery, clientQuery)}
        />
      </PageContainer>
    )
  }

  const coach = coachQuery.data
  const client = clientQuery.data

  if (!client || !coach || client.coachId !== coach.id) {
    return <ClientNotFound />
  }

  const sectionOptions = SECTION_VALUES.map((value) => ({
    value,
    label: t(`clientPage:sections.${value}`),
  }))

  return (
    <PageContainer
      title="client-detail"
      description={t('clientPage:description', { name: client.name })}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mb-4"
        onClick={() => navigate({ to: '/clients' })}
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" strokeWidth={1.5} />
        {t('clientPage:backToClients')}
      </Button>
      <ClientInfoCard client={client} />
      <div className="mt-4">
        <ClientPackageCard client={client} />
      </div>
      <Tabs
        value={section}
        onValueChange={(next) => {
          if (isSectionValue(next)) setSection(next)
        }}
        className="mt-6"
      >
        <SegmentedControl
          value={section}
          onChange={setSection}
          options={sectionOptions}
          label={t('clientPage:sectionsLabel', { name: client.name })}
        />
        <TabsContent value="overview">
          <ClientOverviewSection clientId={client.id} />
        </TabsContent>
        <TabsContent value="progress">
          <ClientProgressSection clientId={client.id} />
        </TabsContent>
        <TabsContent value="checkins">
          <CheckInsSection client={client} />
        </TabsContent>
        <TabsContent value="plans">
          <ClientPlansSection clientId={client.id} />
        </TabsContent>
        <TabsContent value="notes">
          <ClientNotesSection client={client} />
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}

function ClientPage() {
  const { clientId } = Route.useParams()

  if (!clientIdSchema.safeParse(clientId).success) {
    return <ClientNotFound />
  }

  return <ClientPageContent clientId={clientId} />
}

export const Route = createFileRoute('/clients/$clientId')({
  component: ClientPage,
})
