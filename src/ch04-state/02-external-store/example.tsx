import { trackRender } from '../../shared/render-count'
import { createStore, useStore } from './store'

type Prices = Record<string, number>

export const priceStore = createStore<Prices>({ AAPL: 190, MSFT: 410, NVDA: 120 })

export function Ticker({ symbol }: { symbol: string }) {
  trackRender(`Ticker ${symbol}`)
  const price = useStore(priceStore, (prices) => prices[symbol])
  return (
    <li>
      {symbol} {price}
    </li>
  )
}

export function Board() {
  return (
    <ul>
      <Ticker symbol="AAPL" />
      <Ticker symbol="MSFT" />
      <Ticker symbol="NVDA" />
    </ul>
  )
}
