import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { BodyMeasurement } from '@/data/types'
import { getDatabase, ids, resetDatabase } from '@/data/fixtures'
import { AddBodyMeasurementDialog } from '@/features/progress/components/AddBodyMeasurementDialog'
import { useActionToastStore } from '@/stores/actionToastStore'

function getMeasurement(): BodyMeasurement {
  const measurement = getDatabase().bodyMeasurements.find((item) => item.id === ids['measure-1'])
  if (!measurement) {
    throw new Error('Fixture measurement not found')
  }
  return measurement
}

function renderDialog({
  measurement = null,
  onClose = vi.fn<() => void>(),
}: {
  measurement?: BodyMeasurement | null
  onClose?: () => void
} = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const view = render(
    <QueryClientProvider client={queryClient}>
      <AddBodyMeasurementDialog
        clientId={ids['client-1']}
        open
        onClose={onClose}
        measurement={measurement}
      />
    </QueryClientProvider>,
  )
  return { ...view, onClose }
}

describe('AddBodyMeasurementDialog', () => {
  beforeEach(() => {
    resetDatabase()
    useActionToastStore.getState().clear()
  })

  it('requires a date and every measurement before saving', async () => {
    const user = userEvent.setup()
    const { onClose } = renderDialog()

    await user.click(screen.getByRole('button', { name: 'Add measurement' }))

    expect(await screen.findByText('Date is required')).toBeInTheDocument()
    expect(screen.getAllByText('Required')).toHaveLength(5)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('prefills the form when editing and saves the corrected value', async () => {
    const user = userEvent.setup()
    const measurement = getMeasurement()
    const { onClose } = renderDialog({ measurement })

    const waist = screen.getByLabelText('Waist (cm)')
    expect(waist).toHaveValue(82)

    await user.clear(waist)
    await user.type(waist, '80')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => {
      const saved = getDatabase().bodyMeasurements.find((item) => item.id === measurement.id)
      expect(saved?.waist).toBe(80)
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('deletes the measurement after the confirmation step', async () => {
    const user = userEvent.setup()
    const measurement = getMeasurement()
    const { onClose } = renderDialog({ measurement })

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    const confirm = await screen.findByRole('alertdialog')
    await user.click(within(confirm).getByRole('button', { name: 'Delete' }))

    await waitFor(() => {
      expect(getDatabase().bodyMeasurements.some((item) => item.id === measurement.id)).toBe(false)
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
