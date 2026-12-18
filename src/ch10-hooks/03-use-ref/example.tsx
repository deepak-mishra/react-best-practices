import { useCallback, useRef, useState } from 'react'

// A ref is a box React keeps between renders and never looks inside.
// Changing it doesn't render. That's the point, and the trap.

// Broken: clicks are counted in a ref, so the screen never updates.
export function BrokenClickCounter() {
  const clicks = useRef(0)
  return (
    <button type="button" onClick={() => (clicks.current += 1)}>
      clicked {clicks.current} times
    </button>
  )
}

// Fixed: anything the screen shows is state.
export function FixedClickCounter() {
  const [clicks, setClicks] = useState(0)
  return (
    <button type="button" onClick={() => setClicks((n) => n + 1)}>
      clicked {clicks} times
    </button>
  )
}

// Refs are right for values the screen doesn't show: a timer id, the
// previous value, a DOM node, a subscription handle.
export function Stopwatch() {
  const [elapsed, setElapsed] = useState(0)
  const timerId = useRef<ReturnType<typeof setInterval> | null>(null)
  function start() {
    if (timerId.current) return
    timerId.current = setInterval(() => setElapsed((s) => s + 1), 1000)
  }
  function stop() {
    if (timerId.current) clearInterval(timerId.current)
    timerId.current = null
  }
  return (
    <>
      <p>{elapsed}s</p>
      <button type="button" onClick={start}>
        start
      </button>
      <button type="button" onClick={stop}>
        stop
      </button>
    </>
  )
}

// ---- Ref callbacks with cleanup (React 19) ----

export type Observer = { observe: (node: Element) => void; unobserve: (node: Element) => void }

type ObservedProps = { observer: Observer; label: string }

// Inline ref callback: a new function every render, so React detaches the
// old one and attaches the new one on every render. With cleanup that means
// unobserve + observe on every keystroke anywhere above it.
export function InlineObserved({ observer, label }: ObservedProps) {
  return (
    <p
      ref={(node) => {
        if (!node) return
        observer.observe(node)
        return () => observer.unobserve(node)
      }}
    >
      {label}
    </p>
  )
}

// Stable ref callback: attached once, cleaned up once on unmount. It only
// re-attaches if the observer itself changes, which is what you want.
export function StableObserved({ observer, label }: ObservedProps) {
  const attach = useCallback(
    (node: HTMLParagraphElement | null) => {
      if (!node) return
      observer.observe(node)
      return () => observer.unobserve(node)
    },
    [observer],
  )
  return <p ref={attach}>{label}</p>
}
