import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ids, resetDatabase } from '@/data/fixtures'
import type { PlanType } from '@/data/types'
import { ComplianceCard } from '@/features/progress/components/ComplianceCard'

function renderCard(
  clientId: string = ids['client-1'],
  planType: PlanType = 'workout',
  label = 'Workout',
) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <ComplianceCard clientId={clientId} planType={planType} label={label} />
    </QueryClientProvider>,
  )
}

describe('ComplianceCard', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('renders the label and period selector with segmented control', async () => {
    renderCard()
    expect(await screen.findByRole('heading', { name: 'Workout compliance' })).toBeInTheDocument()
    expect(
      await screen.findByRole('group', { name: 'Workout compliance period' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '90 days' })).toBeInTheDocument()
  })

  it('shows adherence and cadence as two labelled numbers', async () => {
    renderCard()
    expect(await screen.findByText('Adherence')).toBeInTheDocument()
    expect(screen.getByText('Cadence')).toBeInTheDocument()
    const percentages = await screen.findAllByText(/\d+%|—/)
    expect(percentages).toHaveLength(2)
    expect(screen.getByText(/items on plan|No items logged/)).toBeInTheDocument()
    expect(screen.getByText(/periods checked in|No periods due/)).toBeInTheDocument()
  })

  it('shows a dash for both metrics when there is no active plan', async () => {
    renderCard(ids['client-8'], 'cardio', 'Cardio')
    const dashes = await screen.findAllByText('—')
    expect(dashes).toHaveLength(2)
    expect(screen.getByText('No items logged')).toBeInTheDocument()
    expect(screen.getByText('No periods due')).toBeInTheDocument()
  })

  it('switches period when a different segment is clicked', async () => {
    const user = userEvent.setup()
    renderCard()
    await user.click(await screen.findByRole('button', { name: 'Month' }))
    expect(screen.getByRole('button', { name: 'Month' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'false')
  })
})
