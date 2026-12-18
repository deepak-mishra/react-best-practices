import { startTransition, useOptimistic, useState } from 'react'

export type SendLike = () => Promise<void>

type Props = { initialLikes: number; sendLike: SendLike }

// Broken: optimistic by hand. The count goes up before the server answers,
// which is right, and stays up when the server says no, which is a lie.
// Adding a rollback in the catch is possible, it's also the code nobody
// remembers to write.
export function BrokenLike({ initialLikes, sendLike }: Props) {
  const [likes, setLikes] = useState(initialLikes)
  return (
    <button
      type="button"
      onClick={() => {
        setLikes((n) => n + 1)
        sendLike().catch(() => {})
      }}
    >
      {likes} likes
    </button>
  )
}

// Fixed: useOptimistic shows a value only while the action is in flight.
// When the action ends React falls back to the real state. Success: you
// set the real state. Failure: you don't, and the optimistic value is gone.
export function FixedLike({ initialLikes, sendLike }: Props) {
  const [likes, setLikes] = useState(initialLikes)
  const [optimisticLikes, addOptimisticLike] = useOptimistic(likes, (current) => current + 1)
  return (
    <button
      type="button"
      onClick={() =>
        startTransition(async () => {
          addOptimisticLike(null)
          try {
            await sendLike()
            startTransition(() => setLikes((n) => n + 1))
          } catch {
            // Nothing to undo. Show a toast here in real code.
          }
        })
      }
    >
      {optimisticLikes} likes
    </button>
  )
}
