import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RoutePending } from '@/components/shared/RoutePending'

describe('RoutePending', () => {
  it('renders a busy loading region with skeleton placeholders', (): void => {
    render(<RoutePending />)
    const region = screen.getByRole('region', { name: 'Loading page' })
    expect(region).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('Loading page')
    expect(region.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(5)
  })
})
