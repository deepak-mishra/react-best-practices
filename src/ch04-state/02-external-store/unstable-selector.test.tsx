import { render } from '@testing-library/react'
import { priceStore } from './example'
import { useStore } from './store'

function BadTicker() {
  const quote = useStore(priceStore, (prices) => ({ price: prices.NVDA }))
  return <p>{quote.price}</p>
}

test('a selector that returns a new object every call never settles', () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<BadTicker />)).toThrow(/Maximum update depth/)
  expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('getSnapshot should be cached'))
  consoleError.mockRestore()
})
