import { useState } from 'react'

// Counting goes through a prop (the test passes a spy) so the compiled and
// uncompiled versions are instrumented exactly the same way.
type RowProps = { label: string; onRender: () => void }

function Row({ label, onRender }: RowProps) {
  'use memo'
  onRender()
  return <li>{label}</li>
}

// The shape of chapter 1's broken page: state in the parent, a child that
// doesn't read it. No memo, no useMemo, no useCallback. The "use memo"
// directive opts this function into the compiler (this repo runs it in
// annotation mode). The compiler caches the <Row> element because its props
// didn't change, so React skips it.
export function CompiledList({ onRowRender }: { onRowRender: () => void }) {
  'use memo'
  const [filter, setFilter] = useState('')
  return (
    <>
      <input aria-label="filter" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <ul>
        <Row label="first" onRender={onRowRender} />
      </ul>
    </>
  )
}

export function UncompiledList({ onRowRender }: { onRowRender: () => void }) {
  const [filter, setFilter] = useState('')
  return (
    <>
      <input aria-label="filter" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <ul>
        <Row label="first" onRender={onRowRender} />
      </ul>
    </>
  )
}
