import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LanguageSection } from '@/features/settings/components/LanguageSection'

const { switchLanguageMock } = vi.hoisted(() => ({ switchLanguageMock: vi.fn() }))

vi.mock('@/i18n/i18n', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/i18n/i18n')>()
  return { ...actual, switchLanguage: switchLanguageMock }
})

describe('LanguageSection', () => {
  beforeEach(() => {
    switchLanguageMock.mockReset()
  })

  it('shows a loader while the Arabic language is loading', async () => {
    let resolveSwitch: () => void = () => undefined
    switchLanguageMock.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveSwitch = resolve
        }),
    )
    const user = userEvent.setup()
    render(<LanguageSection />)

    await user.click(screen.getByRole('button', { name: 'العربية' }))

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Loading language…')
    expect(switchLanguageMock).toHaveBeenCalledWith('ar')

    resolveSwitch()
    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
  })
})
