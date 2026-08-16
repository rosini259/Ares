import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { PageContainer } from '@/components/layout/PageContainer'
import { useClient } from '@/features/clients/hooks/useClient'
import { ClientPlansSection } from '@/features/plans/components/ClientPlansSection'
import { useCoach } from '@/features/settings/hooks/useCoach'

const clientIdSchema = z.uuid()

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

function ClientPage() {
  const { clientId } = Route.useParams()
  const { data: coach, isPending: coachPending } = useCoach()
  const { data: client, isPending: clientPending } = useClient(clientId)

  if (!clientIdSchema.safeParse(clientId).success) {
    return <ClientNotFound />
  }

  if (coachPending || clientPending) {
    return (
      <PageContainer title="client-detail" description="Loading client details.">
        <div className="bg-muted h-24 animate-pulse rounded-md" />
      </PageContainer>
    )
  }

  if (!client || !coach || client.coachId !== coach.id) {
    return <ClientNotFound />
  }

  return (
    <PageContainer
      title="client-detail"
      description={`Plans, check-ins, progress, and compliance for ${client.name}.`}
    >
      <ClientPlansSection clientId={client.id} />
    </PageContainer>
  )
}

export const Route = createFileRoute('/clients/$clientId')({
  component: ClientPage,
})
