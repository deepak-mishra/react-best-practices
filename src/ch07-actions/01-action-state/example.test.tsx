import { act, fireEvent, render, screen } from '@testing-library/react'
import { BrokenCart, FixedCart, type SaveQuantity } from './example'

// Request for 1 takes 50ms, request for 2 takes 10ms.
const save: SaveQuantity = (quantity) =>
  new Promise((resolve) => setTimeout(() => resolve(quantity), quantity === 1 ? 50 : 10))

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test.each([
  ['broken', BrokenCart, 'saved 1'],
  ['fixed', FixedCart, 'saved 2'],
])('%s: click one then two, slow first response -> %s', async (_, Cart, expected) => {
  render(<Cart save={save} />)
  fireEvent.click(screen.getByText('one'))
  fireEvent.click(screen.getByText('two'))
  await act(async () => vi.advanceTimersByTimeAsync(100))
  expect(screen.getByText(/saved/)).toHaveTextContent(expected)
  expect(screen.queryByText('saving')).not.toBeInTheDocument()
})
