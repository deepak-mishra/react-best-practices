import { act, render, screen } from '@testing-library/react'
import { BrokenTicker, FixedTicker } from './example'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test.each([
  ['broken', BrokenTicker, '1'],
  ['fixed', FixedTicker, '5'],
])('%s: after five seconds the ticker shows %s', (_, Ticker, expected) => {
  render(<Ticker />)
  act(() => vi.advanceTimersByTime(5000))
  expect(screen.getByRole('paragraph')).toHaveTextContent(expected)
})
