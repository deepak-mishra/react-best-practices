import { type ReactNode, useState } from 'react'
import { trackRender } from '../../shared/render-count'

function SlowTree() {
  trackRender('SlowTree')
  return <p>Imagine 400 components down here.</p>
}

// Broken: the search text lives in the page, so every keystroke re-renders
// the page, and the page re-renders everything it returns.
export function BrokenPage() {
  const [query, setQuery] = useState('')
  return (
    <>
      <input aria-label="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <SlowTree />
    </>
  )
}

// Fix 1: move the state down into the only component that needs it.
function SearchBox() {
  const [query, setQuery] = useState('')
  return <input aria-label="search" value={query} onChange={(e) => setQuery(e.target.value)} />
}

export function FixedPage() {
  return (
    <>
      <SearchBox />
      <SlowTree />
    </>
  )
}

// Fix 2: when the state has to wrap the slow part (a panel that tracks
// whether it's pinned, say), pass the slow part in as children. The element
// was created by the parent, so React sees the same object and skips it.
function PinnablePanel({ children }: { children: ReactNode }) {
  const [isPinned, setIsPinned] = useState(false)
  return (
    <section className={isPinned ? 'pinned' : undefined}>
      <button type="button" aria-pressed={isPinned} onClick={() => setIsPinned((p) => !p)}>
        pin
      </button>
      {children}
    </section>
  )
}

export function FixedWithChildren() {
  return (
    <PinnablePanel>
      <SlowTree />
    </PinnablePanel>
  )
}
