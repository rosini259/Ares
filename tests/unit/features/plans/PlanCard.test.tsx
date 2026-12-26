import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { Plan } from '@/data/types'
import { PlanCard } from '@/features/plans/components/PlanCard'

function makePlan(overrides: Partial<Plan> = {}): Plan {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    coachId: '00000000-0000-4000-8000-000000000010',
    clientId: '00000000-0000-4000-8000-000000000020',
    type: 'workout',
    title: 'Strength Block',
    subType: 'ppl',
    subSubType: 'push',
    tags: [],
    checkpointDate: null,
    checkInFrequency: 'weekly',
    isActive: true,
    content: { exercises: [] },
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

const MEANINGS = {
  daily:
    "Verify the client logged and completed today's workout and nutrition correctly; fix plan issues if needed.",
  weekly:
    'Confirm the client did everything right over the past 7 days and is ready for the next week.',
  monthly: 'Confirm the client hit the estimated progress goal set for this period.',
} as const

describe('PlanCard cadence copy', () => {
  it.each([
    ['daily', 'Daily check-ins'],
    ['weekly', 'Weekly check-ins'],
    ['monthly', 'Monthly check-ins'],
  ] as const)('shows the %s frequency label and its plain-words meaning', (frequency, badge) => {
    render(
      <PlanCard
        plan={makePlan({ checkInFrequency: frequency })}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )
    expect(screen.getByText(badge)).toBeInTheDocument()
    expect(screen.getByText(MEANINGS[frequency])).toBeInTheDocument()
  })

  it('hides the cadence badge and meaning when no frequency is assigned', () => {
    render(
      <PlanCard plan={makePlan({ checkInFrequency: null })} onEdit={vi.fn()} onDelete={vi.fn()} />,
    )
    expect(screen.queryByText(/check-ins$/)).not.toBeInTheDocument()
    expect(screen.queryByText(MEANINGS.daily)).not.toBeInTheDocument()
  })
})
