import { useEffect, useState } from 'react'

export type Audit = (event: string) => void

type Props = { isAdmin: boolean; audit: Audit }

// React stores a component's hooks as a list, in call order, on the fiber.
// On the next render it walks the same list and matches by position. Call a
// hook only sometimes and every hook after it reads the wrong slot.
export function BrokenToolbar({ isAdmin, audit }: Props) {
  const [label] = useState('Toolbar')
  if (isAdmin) {
    // biome-ignore lint/correctness/useHookAtTopLevel: the conditional hook is the bug being demonstrated
    useEffect(() => audit('admin toolbar shown'), [audit])
  }
  const [theme] = useState('dark')
  return (
    <p>
      {label} ({theme})
    </p>
  )
}

// Fixed: call the hook every time, put the condition inside it.
export function FixedToolbar({ isAdmin, audit }: Props) {
  const [label] = useState('Toolbar')
  useEffect(() => {
    if (isAdmin) audit('admin toolbar shown')
  }, [isAdmin, audit])
  const [theme] = useState('dark')
  return (
    <p>
      {label} ({theme})
    </p>
  )
}
