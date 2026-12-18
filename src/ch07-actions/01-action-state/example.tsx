import { useActionState, useState } from 'react'

export type SaveQuantity = (quantity: number) => Promise<number>

type Props = { save: SaveQuantity }

// Broken: hand-rolled async state. Two quick submits start two requests and
// whichever finishes last wins. If the first is slower, the screen settles
// on the older value while the server holds the newer one.
export function BrokenCart({ save }: Props) {
  const [saved, setSaved] = useState(0)
  const [isSaving, setIsSaving] = useState(false)

  async function submit(quantity: number) {
    setIsSaving(true)
    setSaved(await save(quantity))
    setIsSaving(false)
  }

  return (
    <div>
      <button type="button" onClick={() => submit(1)}>
        one
      </button>
      <button type="button" onClick={() => submit(2)}>
        two
      </button>
      <p>saved {saved}</p>
      {isSaving && <p>saving</p>}
    </div>
  )
}

// Fixed: useActionState queues dispatches and runs them in order, each one
// receiving the result of the previous. Pending state comes for free and is
// true until the queue drains, not until the first request returns.
export function FixedCart({ save }: Props) {
  const [saved, dispatch, isPending] = useActionState(
    async (_previous: number, quantity: number) => save(quantity),
    0,
  )
  return (
    <form>
      <button type="submit" formAction={() => dispatch(1)}>
        one
      </button>
      <button type="submit" formAction={() => dispatch(2)}>
        two
      </button>
      <p>saved {saved}</p>
      {isPending && <p>saving</p>}
    </form>
  )
}
