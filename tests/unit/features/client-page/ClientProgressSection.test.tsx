import { beforeEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ids, resetDatabase } from '@/data/fixtures'
import { ClientProgressSection } from '@/features/client-page/components/ClientProgressSection'

function renderSection(clientId: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <ClientProgressSection clientId={clientId} />
    </QueryClientProvider>,
  )
}

describe('ClientProgressSection', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('shows body weight change, measurements chart, and photos with mandatory alt text', async () => {
    renderSection(ids['client-1'])
    expect(await screen.findByText(/70 kg → 68\.5 kg/)).toBeInTheDocument()
    expect(screen.getByText('Change per check-in')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Measurements' })).toBeInTheDocument()
    const photos = await screen.findAllByAltText(/Progress photo from/)
    expect(photos.length).toBeGreaterThan(0)
    for (const image of photos) {
      expect(image.getAttribute('alt')).toMatch(/Progress photo from/)
    }
  })

  it('shows add buttons and opens the dialogs', async () => {
    const user = userEvent.setup()
    renderSection(ids['client-1'])
    expect(await screen.findByRole('button', { name: 'Add photo' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add measurement' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add photo' }))
    expect(await screen.findByRole('heading', { name: 'Add progress photo' })).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Share note with client' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await user.click(screen.getByRole('button', { name: 'Add measurement' }))
    expect(await screen.findByRole('heading', { name: 'Add measurement' })).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Share note with client' })).toBeInTheDocument()
  })

  it('shows empty states for a client without data', async () => {
    renderSection(ids['client-6'])
    expect(await screen.findByText('No body weight recorded yet.')).toBeInTheDocument()
    expect(screen.getByText('No measurements recorded yet.')).toBeInTheDocument()
    expect(screen.getByText('No progress photos yet.')).toBeInTheDocument()
  })
})
