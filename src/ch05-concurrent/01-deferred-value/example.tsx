import { memo, useDeferredValue, useState, useTransition } from 'react'

const allProducts = Array.from({ length: 5_000 }, (_, i) => `product ${i}`)

function burnCpu(milliseconds: number) {
  const end = performance.now() + milliseconds
  while (performance.now() < end) {
    // Simulates an expensive row. Real apps get here with charts, rich text,
    // or 400 rows of formatted numbers.
  }
}

const SlowResults = memo(function SlowResults({ query }: { query: string }) {
  const matches = allProducts.filter((p) => p.includes(query)).slice(0, 200)
  return (
    <ul>
      {matches.map((product) => {
        burnCpu(0.3)
        return <li key={product}>{product}</li>
      })}
    </ul>
  )
})

// Broken: the input and the 60ms list render are the same urgent update.
// The keystroke can't paint until the list is done. Typing feels sticky.
export function BrokenSearch() {
  const [query, setQuery] = useState('')
  return (
    <div>
      <input aria-label="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <SlowResults query={query} />
    </div>
  )
}

// Fixed: the input renders with the new query right away. The list renders
// with the old (deferred) query first, which memo skips, then React renders
// it again in the background and throws that work away if you keep typing.
// memo is not optional here: without it the urgent render still pays.
export function FixedSearch() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const isStale = query !== deferredQuery
  return (
    <div>
      <input aria-label="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className={isStale ? 'stale' : undefined}>
        <SlowResults query={deferredQuery} />
      </div>
    </div>
  )
}

// Same idea when you own the state update rather than receive a value:
// startTransition marks the expensive update as interruptible.
export function TabsWithTransition() {
  const [tab, setTab] = useState<'about' | 'products'>('about')
  const [isPending, startTransition] = useTransition()
  return (
    <div>
      <button type="button" onClick={() => startTransition(() => setTab('about'))}>
        about
      </button>
      <button type="button" onClick={() => startTransition(() => setTab('products'))}>
        products {isPending ? '(loading)' : ''}
      </button>
      {tab === 'about' ? <p>About us</p> : <SlowResults query="" />}
    </div>
  )
}
