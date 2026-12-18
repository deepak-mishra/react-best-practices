import { useEffect, useState } from 'react'

// Broken: the effect runs once, so the interval callback closes over the
// count from the first render, which is 0, forever. It sets 0 + 1 every tick.
export function BrokenTicker() {
  const [count, setCount] = useState(0)
  // biome-ignore lint/correctness/useExhaustiveDependencies: the missing dependency is the bug being demonstrated
  useEffect(() => {
    const id = setInterval(() => setCount(count + 1), 1000)
    return () => clearInterval(id)
  }, [])
  return <p>{count}</p>
}

// Fixed: the updater form asks React for the current value instead of
// reading a captured one. The effect still runs once.
export function FixedTicker() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setCount((current) => current + 1), 1000)
    return () => clearInterval(id)
  }, [])
  return <p>{count}</p>
}
