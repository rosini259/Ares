import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from '@/components/layout/PageContainer'

function SettingsPage() {
  return (
    <PageContainer
      title="settings"
      description="Manage your profile, toast preferences, and subscription tier."
    />
  )
}

export const Route = createFileRoute('/settings/')({
  component: SettingsPage,
})
