import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from '@/components/layout/PageContainer'

function PlanBuilderPage() {
  return (
    <PageContainer
      title="plan-builder"
      description="Build reusable workout, nutrition, and cardio plan templates, then assign them to clients."
    />
  )
}

export const Route = createFileRoute('/plan-builder/')({
  component: PlanBuilderPage,
})
