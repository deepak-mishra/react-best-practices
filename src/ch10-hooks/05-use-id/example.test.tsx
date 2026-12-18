import { render, screen } from '@testing-library/react'
import { BrokenEmailField, FixedEmailField, TwoFields } from './example'

test('broken: the second label points at the first input', () => {
  render(<TwoFields Field={BrokenEmailField} />)
  const inputs = screen.getAllByRole('textbox')
  expect(screen.getByLabelText('Personal email')).toBe(inputs[0])
})

test('fixed: each label points at its own input', () => {
  render(<TwoFields Field={FixedEmailField} />)
  const inputs = screen.getAllByRole('textbox')
  expect(screen.getByLabelText('Work email')).toBe(inputs[0])
  expect(screen.getByLabelText('Personal email')).toBe(inputs[1])
  // No colons, so the id works unescaped in a CSS selector.
  expect(inputs[0]?.id).not.toContain(':')
  expect(inputs[0]?.id).not.toBe(inputs[1]?.id)
})
