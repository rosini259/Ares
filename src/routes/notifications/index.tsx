import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from '@/components/layout/PageContainer'

function NotificationsPage() {
  return (
    <PageContainer
      title="notifications"
      description="A history of every alert — including ones you have dismissed."
    />
  )
}

export const Route = createFileRoute('/notifications/')({
  component: NotificationsPage,
})
