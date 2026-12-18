import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderCount } from '../../shared/render-count'
import {
  BrokenCart,
  BrokenNote,
  BrokenTripleCounter,
  FixedCart,
  FixedNote,
  FixedTripleCounter,
  ResetButton,
} from './example'

test.each([
  ['broken', BrokenNote, 4],
  ['fixed (lazy)', FixedNote, 1],
])('%s: three keystrokes call loadDraft %i times', async (_, Note, expected) => {
  const loadDraft = vi.fn(() => '')
  render(<Note loadDraft={loadDraft} />)
  await userEvent.type(screen.getByLabelText('note'), 'abc')
  expect(loadDraft).toHaveBeenCalledTimes(expected)
})

test.each([
  ['broken', BrokenTripleCounter, '1'],
  ['fixed', FixedTripleCounter, '3'],
])('%s: three increments in one click give %s', (_, Counter, expected) => {
  render(<Counter />)
  fireEvent.click(screen.getByRole('button'))
  expect(screen.getByRole('button')).toHaveTextContent(expected)
})

test.each([
  ['broken (mutation)', BrokenCart, '0 items'],
  ['fixed (new object)', FixedCart, '1 items'],
])('%s: after adding a book the screen shows %s', (_, Cart, expected) => {
  render(<Cart />)
  fireEvent.click(screen.getByRole('button'))
  expect(screen.getByRole('paragraph')).toHaveTextContent(expected)
})

test('setting the current value again does not render', () => {
  render(<ResetButton />)
  fireEvent.click(screen.getByRole('button'))
  fireEvent.click(screen.getByRole('button'))
  expect(renderCount('ResetButton')).toBe(1)
})
