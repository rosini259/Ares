import { render, screen } from '@testing-library/react'

function TestComponent() {
  return <p>vitest ready</p>
}

test('renders a test component', () => {
  render(<TestComponent />)
  expect(screen.getByText('vitest ready')).toBeInTheDocument()
})
