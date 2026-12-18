import { useEffect, useState } from 'react'

export type FetchUser = (id: string, signal: AbortSignal) => Promise<string>

type Props = { userId: string; fetchUser: FetchUser }

// Broken: whichever request resolves last wins, not whichever was asked for
// last. Click user 1, then user 2, and if the server answers 2 before 1 the
// screen ends up showing user 1 under a "user 2" heading.
export function BrokenProfile({ userId, fetchUser }: Props) {
  const [name, setName] = useState<string | null>(null)
  useEffect(() => {
    fetchUser(userId, new AbortController().signal).then(setName)
  }, [userId, fetchUser])
  return <p>{name ?? 'loading'}</p>
}

type Loaded = { userId: string; name: string }

// Fixed: the cleanup runs before the next effect, so it can cancel the old
// request. Abort stops the network work; the ignore flag covers any promise
// that resolves anyway. Storing which user the data belongs to means the
// previous user's name is never shown under the new id while loading.
export function FixedProfile({ userId, fetchUser }: Props) {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    let ignore = false
    fetchUser(userId, controller.signal).then(
      (name) => {
        if (!ignore) setLoaded({ userId, name })
      },
      (error: unknown) => {
        if (!controller.signal.aborted) throw error
      },
    )
    return () => {
      ignore = true
      controller.abort()
    }
  }, [userId, fetchUser])
  return <p>{loaded?.userId === userId ? loaded.name : 'loading'}</p>
}
