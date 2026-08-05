import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ToastHost } from '@/features/notifications/components/ToastHost'
import { useToastStore } from '@/stores/toastStore'
import type { ToastItem } from '@/stores/toastStore'

function makeToast(id: string, message: string): ToastItem {
  return { id, message, type: 'package_expired' }
}

describe('ToastHost', () => {
  beforeEach(() => {
    useToastStore.getState().clear()
  })

  it('renders nothing when there are no visible toasts', () => {
    render(<ToastHost />)
    expect(screen.queryAllByRole('status')).toHaveLength(0)
  })

  it('renders visible toasts', () => {
    useToastStore.getState().push(makeToast('toast-1', "Karim Nour's package expired"))
    render(<ToastHost />)
    expect(screen.getByRole('status')).toHaveTextContent("Karim Nour's package expired")
  })

  it('dismisses a toast when its dismiss button is clicked', async () => {
    const user = userEvent.setup()
    useToastStore.getState().push(makeToast('toast-1', 'Test alert'))
    render(<ToastHost />)
    await user.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    expect(screen.queryAllByRole('status')).toHaveLength(0)
  })
})
