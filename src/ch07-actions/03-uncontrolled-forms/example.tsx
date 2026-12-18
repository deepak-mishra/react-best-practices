import { useState } from 'react'
import { trackRender } from '../../shared/render-count'

const fieldNames = Array.from({ length: 30 }, (_, i) => `field${i}`)

function Field({
  name,
  value,
  onChange,
}: {
  name: string
  value?: string
  onChange?: (v: string) => void
}) {
  trackRender('Field')
  const input = onChange ? (
    <input id={name} name={name} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  ) : (
    <input id={name} name={name} defaultValue="" />
  )
  return (
    <div>
      <label htmlFor={name}>{name}</label>
      {input}
    </div>
  )
}

export type Submit = (values: Record<string, string>) => void

// Broken: every field controlled from one state object. Each keystroke
// renders the form and all 30 fields. On a slow phone with a real design
// system input, that's where the typing lag in big forms comes from.
export function BrokenForm({ onSubmit }: { onSubmit: Submit }) {
  const [values, setValues] = useState<Record<string, string>>({})
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(values)
      }}
    >
      {fieldNames.map((name) => (
        <Field
          key={name}
          name={name}
          value={values[name]}
          onChange={(v) => setValues((all) => ({ ...all, [name]: v }))}
        />
      ))}
      <button type="submit">save</button>
    </form>
  )
}

// Fixed: the DOM already stores input values. Read them once, on submit.
// A form action gets FormData directly. Keep a field controlled only when
// the UI reacts to it while typing (live validation, dependent fields), and
// then give it local state, not form-wide state.
export function FixedForm({ onSubmit }: { onSubmit: Submit }) {
  return (
    <form
      action={(formData) =>
        onSubmit(Object.fromEntries([...formData].map(([k, v]) => [k, String(v)])))
      }
    >
      {fieldNames.map((name) => (
        <Field key={name} name={name} />
      ))}
      <button type="submit">save</button>
    </form>
  )
}
