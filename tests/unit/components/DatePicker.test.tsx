import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DatePicker } from '@/components/ui/date-picker'

function ControlledDatePicker({ onChange }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState('')

  return (
    <div>
      <DatePicker
        id="date"
        value={value}
        onChange={(next) => {
          setValue(next)
          onChange?.(next)
        }}
      />
      <button type="button" onClick={() => setValue('2026-05-06')}>
        Set external date
      </button>
      <output aria-label="Selected date">{value}</output>
    </div>
  )
}

describe('DatePicker', () => {
  it('formats partially typed dates and reports the value once it is valid', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn<(value: string) => void>()
    render(<ControlledDatePicker onChange={onChange} />)

    const input = screen.getByRole('textbox')
    await user.type(input, '2026-12')

    expect(input).toHaveValue('2026-12-')
    expect(onChange).not.toHaveBeenCalled()

    await user.type(input, '30')

    expect(input).toHaveValue('2026-12-30')
    expect(screen.getByLabelText('Selected date')).toHaveTextContent('2026-12-30')
    expect(onChange).toHaveBeenLastCalledWith('2026-12-30')
  })

  it('clears the value when the text is emptied', async () => {
    const user = userEvent.setup()
    render(<ControlledDatePicker />)

    const input = screen.getByRole('textbox')
    await user.type(input, '2026-12-30')
    await user.clear(input)

    expect(input).toHaveValue('')
    expect(screen.getByLabelText('Selected date')).toHaveTextContent('')
  })

  it('shows an external value update over a partial draft', async () => {
    const user = userEvent.setup()
    render(<ControlledDatePicker />)

    const input = screen.getByRole('textbox')
    await user.type(input, '2026-1')
    expect(input).toHaveValue('2026-1')

    await user.click(screen.getByRole('button', { name: 'Set external date' }))

    expect(input).toHaveValue('2026-05-06')
  })
})
