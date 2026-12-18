import { useState } from 'react'
import { trackRender } from '../../shared/render-count'

// ---- Lazy initial state ----

export type LoadDraft = () => string

// Broken: loadDraft() runs on every render. React ignores the result after
// the first one, but you still pay for reading storage and parsing JSON.
export function BrokenNote({ loadDraft }: { loadDraft: LoadDraft }) {
  const [draft, setDraft] = useState(loadDraft())
  return <textarea aria-label="note" value={draft} onChange={(e) => setDraft(e.target.value)} />
}

// Fixed: pass the function, not its result. React calls it once, on mount.
export function FixedNote({ loadDraft }: { loadDraft: LoadDraft }) {
  const [draft, setDraft] = useState(loadDraft)
  return <textarea aria-label="note" value={draft} onChange={(e) => setDraft(e.target.value)} />
}

// ---- State is a snapshot ----

// Broken: count is a constant for this render. Three calls all compute 0 + 1.
export function BrokenTripleCounter() {
  const [count, setCount] = useState(0)
  return (
    <button
      type="button"
      onClick={() => {
        setCount(count + 1)
        setCount(count + 1)
        setCount(count + 1)
      }}
    >
      {count}
    </button>
  )
}

// Fixed: updaters are queued and each receives the result of the previous.
export function FixedTripleCounter() {
  const [count, setCount] = useState(0)
  return (
    <button
      type="button"
      onClick={() => {
        setCount((c) => c + 1)
        setCount((c) => c + 1)
        setCount((c) => c + 1)
      }}
    >
      {count}
    </button>
  )
}

// ---- Same reference, no render ----

type Cart = { items: string[] }

// Broken: mutates the array and sets the same object back. Object.is says
// nothing changed, so React skips the render and the UI shows stale data.
export function BrokenCart() {
  const [cart, setCart] = useState<Cart>({ items: [] })
  return (
    <>
      <button
        type="button"
        onClick={() => {
          cart.items.push('book')
          setCart(cart)
        }}
      >
        add
      </button>
      <p>{cart.items.length} items</p>
    </>
  )
}

// Fixed: new object, new array.
export function FixedCart() {
  const [cart, setCart] = useState<Cart>({ items: [] })
  return (
    <>
      <button type="button" onClick={() => setCart((c) => ({ ...c, items: [...c.items, 'book'] }))}>
        add
      </button>
      <p>{cart.items.length} items</p>
    </>
  )
}

// The flip side of the same rule: setting a value equal to the current one
// is free. React bails out without rendering.
export function ResetButton() {
  const [count, setCount] = useState(0)
  trackRender('ResetButton')
  return (
    <button type="button" onClick={() => setCount(0)}>
      reset {count}
    </button>
  )
}
