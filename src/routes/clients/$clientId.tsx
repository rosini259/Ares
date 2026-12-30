import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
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

const SECTION_OPTIONS = [
  { value: 'overview' as const, label: 'Overview' },
  { value: 'progress' as const, label: 'Progress' },
  { value: 'checkins' as const, label: 'Check-ins' },
  { value: 'plans' as const, label: 'Plans' },
  { value: 'notes' as const, label: 'Notes' },
]

type SectionValue = (typeof SECTION_OPTIONS)[number]['value']

function isSectionValue(value: string): value is SectionValue {
  return SECTION_OPTIONS.some((option) => option.value === value)
}

function ClientNotFound() {
  return (
    <PageContainer
      title="client-detail"
      description="This client could not be found, or you do not have access to it."
    >
      <p className="text-muted-foreground text-sm">Client not found.</p>
    </PageContainer>
  )
}

function ClientPageContent({ clientId }: { clientId: string }) {
  const navigate = useNavigate()
  const coachQuery = useCoach()
  const clientQuery = useClient(clientId)
  const [section, setSection] = useState<SectionValue>('overview')

  if (coachQuery.isPending || clientQuery.isPending) {
    return (
      <PageContainer title="client-detail" description="Loading client details.">
        <Skeleton className="h-24 w-full" />
      </PageContainer>
    )
  }

  if (coachQuery.isError || clientQuery.isError) {
    return (
      <PageContainer title="client-detail" description="Client details could not be loaded.">
        <QueryErrorState
          message="Couldn't load this client. Please try again."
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

  return (
    <PageContainer
      title="client-detail"
      description={`Plans, check-ins, progress, and notes for ${client.name}.`}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mb-4"
        onClick={() => navigate({ to: '/clients' })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
        Back to clients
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
          options={SECTION_OPTIONS}
          label={`${client.name} sections`}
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
