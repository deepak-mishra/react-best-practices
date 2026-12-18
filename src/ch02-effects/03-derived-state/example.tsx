import { useEffect, useState } from 'react'
import { trackRender } from '../../shared/render-count'

type Item = { name: string; done: boolean }

type Props = { items: Item[] }

// Broken: the visible list is a copy of props kept in sync by an effect.
// Each change renders twice (once stale, once corrected) and for one commit
// the screen shows data that doesn't match its props.
export function BrokenTodoCount({ items }: Props) {
  const [remaining, setRemaining] = useState(0)
  trackRender('BrokenTodoCount')
  trackRender(`BrokenTodoCount showed ${remaining}`)
  useEffect(() => {
    setRemaining(items.filter((item) => !item.done).length)
  }, [items])
  return <p>{remaining} left</p>
}

// Fixed: if you can compute it from props or state, compute it during render.
// Only reach for useMemo when the computation is measurably slow.
export function FixedTodoCount({ items }: Props) {
  trackRender('FixedTodoCount')
  const remaining = items.filter((item) => !item.done).length
  return <p>{remaining} left</p>
}
