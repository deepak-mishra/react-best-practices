import { useState } from 'react'

// The compiler skips components that do side effects during render, so
// counting has to happen outside the component: the test passes a spy.
type RowProps = { label: string; onRender: () => void }

function Row({ label, onRender }: RowProps) {
  'use memo'
  onRender()
  return <li>{label}</li>
}

// Same code as chapter 1's broken page. No memo, no useMemo, no useCallback.
// The "use memo" directive opts this file into the compiler (this repo runs
// it in annotation mode). The compiler caches the <Row> element because its
// props didn't change, so React skips it.
export function CompiledList({ onRowRender }: { onRowRender: () => void }) {
  'use memo'
  const [filter, setFilter] = useState('')
  return (
    <div>
      <input aria-label="filter" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <ul>
        <Row label="first" onRender={onRowRender} />
      </ul>
    </div>
  )
}

export function UncompiledList({ onRowRender }: { onRowRender: () => void }) {
  const [filter, setFilter] = useState('')
  return (
    <div>
      <input aria-label="filter" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <ul>
        <Row label="first" onRender={onRowRender} />
      </ul>
    </div>
  )
}
