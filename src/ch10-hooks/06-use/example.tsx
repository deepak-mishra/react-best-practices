import { createContext, use, useContext } from 'react'

const CurrencyContext = createContext('EUR')

type Props = { amount: number; isFree: boolean }

// Old shape: useContext can't sit after an early return, so it's read even
// when the component returns before using it.
export function PriceWithUseContext({ amount, isFree }: Props) {
  const currency = useContext(CurrencyContext)
  if (isFree) return <span>free</span>
  return (
    <span>
      {amount} {currency}
    </span>
  )
}

// React 19: use() is the one hook that may be called conditionally, after
// an early return or inside an if. It reads context or unwraps a promise.
export function Price({ amount, isFree }: Props) {
  if (isFree) return <span>free</span>
  const currency = use(CurrencyContext)
  return (
    <span>
      {amount} {currency}
    </span>
  )
}

export function Checkout({ currency }: { currency: string }) {
  return (
    <CurrencyContext value={currency}>
      <Price amount={0} isFree />
      <Price amount={42} isFree={false} />
    </CurrencyContext>
  )
}
