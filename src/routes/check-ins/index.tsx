import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from '@/components/layout/PageContainer'

function CheckInsPage() {
  return (
    <PageContainer
      title="check-ins"
      description="Log and review structured check-ins for your clients across plans."
    />
  )
}

export const Route = createFileRoute('/check-ins/')({
  component: CheckInsPage,
})
