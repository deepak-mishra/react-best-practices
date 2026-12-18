import { act, render, screen } from '@testing-library/react'
import { renderCount } from '../../shared/render-count'
import { Board, priceStore } from './example'

test('only the ticker whose price changed re-renders', () => {
  render(<Board />)
  act(() => priceStore.setState((prices) => ({ ...prices, NVDA: 125 })))
  act(() => priceStore.setState((prices) => ({ ...prices, NVDA: 131 })))

  expect(screen.getByText('NVDA 131')).toBeInTheDocument()
  expect(renderCount('Ticker NVDA')).toBe(3)
  expect(renderCount('Ticker AAPL')).toBe(1)
  expect(renderCount('Ticker MSFT')).toBe(1)
})
