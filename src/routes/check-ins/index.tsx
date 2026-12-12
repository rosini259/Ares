import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from '@/components/layout/PageContainer'
import { CheckInInbox } from '@/features/check-ins/components/CheckInInbox'
import { useCoach } from '@/features/settings/hooks/useCoach'

function CheckInsPage() {
  const { data: coach, isPending } = useCoach()

  return (
    <PageContainer
      title="check-ins"
      description="Review client-submitted check-ins. Open a client to see what changed and mark their submissions as reviewed."
    >
      <h2 className="font-heading mb-4 text-lg font-semibold">Clients</h2>
      {isPending ? null : coach ? <CheckInInbox coachId={coach.id} /> : null}
    </PageContainer>
  )
}

export const Route = createFileRoute('/check-ins/')({
  component: CheckInsPage,
})
