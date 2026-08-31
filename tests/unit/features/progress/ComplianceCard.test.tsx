import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ids, resetDatabase } from '@/data/fixtures'
import { ComplianceCard } from '@/features/progress/components/ComplianceCard'

function renderCard() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <ComplianceCard clientId={ids['client-1']} planType="workout" label="Workout" />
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

  it('switches period when a different segment is clicked', async () => {
    const user = userEvent.setup()
    renderCard()
    await user.click(await screen.findByRole('button', { name: 'Month' }))
    expect(screen.getByRole('button', { name: 'Month' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('shows a percentage or a dash when no data', async () => {
    renderCard()
    const rate = await screen.findByText(/\d+%|—/)
    expect(rate).toBeInTheDocument()
  })
})
