import { useFormStatus } from 'react-dom'

export type Subscribe = (formData: FormData) => Promise<void>

// Broken: useFormStatus reads the status of a <form> *above* the calling
// component. Here the form is rendered by the same component, so there's
// no parent form and pending is always false. Double submits get through.
export function BrokenNewsletter({ subscribe }: { subscribe: Subscribe }) {
  const { pending } = useFormStatus()
  return (
    <form action={subscribe}>
      <input name="email" aria-label="email" defaultValue="dee@example.com" />
      <button type="submit" disabled={pending}>
        subscribe
      </button>
    </form>
  )
}

// Fixed: move the hook into a component rendered inside the form. Any
// design-system submit button can do this without props being threaded in.
function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'subscribing' : 'subscribe'}
    </button>
  )
}

export function FixedNewsletter({ subscribe }: { subscribe: Subscribe }) {
  return (
    <form action={subscribe}>
      <input name="email" aria-label="email" defaultValue="dee@example.com" />
      <SubmitButton />
    </form>
  )
}
