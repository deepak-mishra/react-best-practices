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
    <div>
      <input aria-label="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <SlowTree />
    </div>
  )
}

// Fix 1: move the state down into the only component that needs it.
function SearchBox() {
  const [query, setQuery] = useState('')
  return <input aria-label="search" value={query} onChange={(e) => setQuery(e.target.value)} />
}

export function FixedPage() {
  return (
    <div>
      <SearchBox />
      <SlowTree />
    </div>
  )
}

// Fix 2: when the state has to wrap the slow part (a layout that tracks
// scroll, say), pass the slow part in as children. The element was created
// by the parent, so React sees the same object and skips it.
function ScrollShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(0)
  return (
    <div>
      <button type="button" onClick={() => setScrolled((n) => n + 1)}>
        scroll ({scrolled})
      </button>
      {children}
    </div>
  )
}

export function FixedWithChildren() {
  return (
    <ScrollShell>
      <SlowTree />
    </ScrollShell>
  )
}
