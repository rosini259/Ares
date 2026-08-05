import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from '@/components/layout/PageContainer'

function HomePage() {
  return (
    <PageContainer
      title="home"
      description="Overview of your coaching business — revenue, active clients, and toasts."
    />
  )
}

export const Route = createFileRoute('/')({
  component: HomePage,
})
