import { useState } from 'react'

// Broken: Field is declared inside the form. Every render of the form makes
// a brand new Field function, React compares types by reference, sees a
// different component, and unmounts the old one. Its state and focus go
// with it.
export function BrokenForm() {
  const [saves, setSaves] = useState(0)

  // biome-ignore lint/correctness/noComponentHookFactories: this is the bug the example demonstrates
  function Field() {
    const [value, setValue] = useState('')
    return <input aria-label="name" value={value} onChange={(e) => setValue(e.target.value)} />
  }

  return (
    <div>
      <Field />
      <button type="button" onClick={() => setSaves((n) => n + 1)}>
        save ({saves})
      </button>
    </div>
  )
}

function Field() {
  const [value, setValue] = useState('')
  return <input aria-label="name" value={value} onChange={(e) => setValue(e.target.value)} />
}

export function FixedForm() {
  const [saves, setSaves] = useState(0)
  return (
    <div>
      <Field />
      <button type="button" onClick={() => setSaves((n) => n + 1)}>
        save ({saves})
      </button>
    </div>
  )
}
