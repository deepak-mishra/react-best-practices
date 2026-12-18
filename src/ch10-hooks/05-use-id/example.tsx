import { useId } from 'react'

// Broken: a hardcoded id. Render the field twice and both labels point at
// the first input; the second one is unlabeled for screen readers.
export function BrokenEmailField({ label }: { label: string }) {
  return (
    <>
      <label htmlFor="email">{label}</label>
      <input id="email" type="email" />
    </>
  )
}

// Fixed: useId gives a stable id per component instance that also matches
// between server and client render, which Math.random() or a counter don't.
export function FixedEmailField({ label }: { label: string }) {
  const id = useId()
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="email" />
    </>
  )
}

export function TwoFields({ Field }: { Field: typeof FixedEmailField }) {
  return (
    <form>
      <Field label="Work email" />
      <Field label="Personal email" />
    </form>
  )
}
