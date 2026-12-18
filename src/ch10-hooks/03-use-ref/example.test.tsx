import { act, fireEvent, render, screen } from '@testing-library/react'
import {
  BrokenClickCounter,
  FixedClickCounter,
  InlineObserved,
  type Observer,
  StableObserved,
  Stopwatch,
} from './example'

test.each([
  ['broken (ref)', BrokenClickCounter, 'clicked 0 times'],
  ['fixed (state)', FixedClickCounter, 'clicked 2 times'],
])('%s: after two clicks the button says "%s"', (_, Counter, expected) => {
  render(<Counter />)
  fireEvent.click(screen.getByRole('button'))
  fireEvent.click(screen.getByRole('button'))
  expect(screen.getByRole('button')).toHaveTextContent(expected)
})

test('a ref holding the timer id makes start idempotent', () => {
  vi.useFakeTimers()
  render(<Stopwatch />)
  fireEvent.click(screen.getByText('start'))
  fireEvent.click(screen.getByText('start'))
  act(() => vi.advanceTimersByTime(3000))
  fireEvent.click(screen.getByText('stop'))
  act(() => vi.advanceTimersByTime(3000))
  expect(screen.getByText('3s')).toBeInTheDocument()
  vi.useRealTimers()
})

function fakeObserver() {
  const log: string[] = []
  const observer: Observer = {
    observe: () => log.push('observe'),
    unobserve: () => log.push('unobserve'),
  }
  return { log, observer }
}

test.each([
  [
    'inline callback',
    InlineObserved,
    ['observe', 'unobserve', 'observe', 'unobserve', 'observe', 'unobserve'],
  ],
  ['stable callback', StableObserved, ['observe', 'unobserve']],
])('%s: two re-renders then unmount', (_, Observed, expected) => {
  const { log, observer } = fakeObserver()
  const { rerender, unmount } = render(<Observed observer={observer} label="a" />)
  rerender(<Observed observer={observer} label="b" />)
  rerender(<Observed observer={observer} label="c" />)
  unmount()
  expect(log).toEqual(expected)
})
