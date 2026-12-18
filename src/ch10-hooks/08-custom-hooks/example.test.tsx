import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import { BrokenChart, FixedChart, TwoSwitches, useToggle } from './example'

const read = () => ({ width: 1280, height: 720 })

test.each([
  ['broken (new object)', BrokenChart, 3],
  ['fixed (state object)', FixedChart, 1],
])('%s: two unrelated re-renders run the layout effect %i times', (_, Chart, expected) => {
  const onLayout = vi.fn()
  render(<Chart read={read} onLayout={onLayout} />)
  fireEvent.click(screen.getByRole('button'))
  fireEvent.click(screen.getByRole('button'))
  expect(onLayout).toHaveBeenCalledTimes(expected)
})

test('two calls to the same hook keep separate state', () => {
  render(<TwoSwitches />)
  fireEvent.click(screen.getByRole('button', { name: 'wifi' }))
  expect(screen.getByRole('button', { name: 'wifi' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'bluetooth' })).toHaveAttribute('aria-pressed', 'false')
})

test('the toggle function keeps its identity across renders', () => {
  const { result, rerender } = renderHook(() => useToggle())
  const first = result.current[1]
  rerender()
  expect(result.current[1]).toBe(first)
})
