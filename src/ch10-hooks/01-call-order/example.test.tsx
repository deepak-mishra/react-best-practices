import { render, screen } from '@testing-library/react'
import { BrokenToolbar, FixedToolbar } from './example'

test('broken: a hook that appears on a later render shifts every slot after it', () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
  const audit = vi.fn()
  const { rerender } = render(<BrokenToolbar isAdmin={false} audit={audit} />)
  // The second useState now reads the slot that holds the effect's data, and
  // crashes trying to treat it as state.
  expect(() => rerender(<BrokenToolbar isAdmin audit={audit} />)).toThrow(TypeError)
  const messages = consoleError.mock.calls.map((args) => String(args[0]))
  expect(
    messages.some((m) => m.includes('React has detected a change in the order of Hooks')),
  ).toBe(true)
  consoleError.mockRestore()
})

test('fixed: same hooks every render, condition inside the effect', () => {
  const audit = vi.fn()
  const { rerender } = render(<FixedToolbar isAdmin={false} audit={audit} />)
  rerender(<FixedToolbar isAdmin audit={audit} />)
  expect(screen.getByRole('paragraph')).toHaveTextContent('Toolbar (dark)')
  expect(audit).toHaveBeenCalledTimes(1)
})
