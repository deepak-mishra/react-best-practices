import { useEffect } from 'react'

export type Subscriptions = { add: (id: string) => void; remove: (id: string) => void }

type Props = { id: string; subscriptions: Subscriptions }

// Broken: subscribes and never unsubscribes. In production it looks fine
// until the component remounts. StrictMode in development mounts, unmounts
// and mounts again on purpose, so you see the duplicate on day one instead
// of in a bug report.
export function BrokenWidget({ id, subscriptions }: Props) {
  useEffect(() => {
    subscriptions.add(id)
  }, [id, subscriptions])
  return null
}

// Fixed: every setup gets a cleanup that undoes it. Then setup, cleanup,
// setup is indistinguishable from a single setup, which is the whole point.
export function FixedWidget({ id, subscriptions }: Props) {
  useEffect(() => {
    subscriptions.add(id)
    return () => subscriptions.remove(id)
  }, [id, subscriptions])
  return null
}
