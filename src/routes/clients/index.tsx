import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from '@/components/layout/PageContainer'

function ClientsPage() {
  return (
    <PageContainer
      title="clients"
      description="Create, view, search, tag, and archive your clients."
    />
  )
}

export const Route = createFileRoute('/clients/')({
  component: ClientsPage,
})
