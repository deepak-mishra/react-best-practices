import { memo, useState } from 'react'
import { trackRender } from '../../shared/render-count'

const ids = Array.from({ length: 1_000 }, (_, i) => i)

type RowProps = { id: number; isSelected: boolean; onSelect: (id: number) => void }

function Row({ id, isSelected, onSelect }: RowProps) {
  trackRender('Row')
  return (
    <li>
      <button type="button" aria-pressed={isSelected} onClick={() => onSelect(id)}>
        row {id}
      </button>
    </li>
  )
}

// Broken: no memo and a new onSelect every render. Clicking one row renders
// all 1,000. Passing selectedId (instead of a boolean) to a memo row has the
// same effect, because every row's props change when the selection does.
export function BrokenTable() {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  return (
    <ul>
      {ids.map((id) => (
        <Row
          key={id}
          id={id}
          isSelected={id === selectedId}
          onSelect={(next) => setSelectedId(next)}
        />
      ))}
    </ul>
  )
}

// Fixed: memo rows, a stable callback, and a per-row boolean. A selection
// change now flips exactly two rows: the old one and the new one. State
// setters are already stable, so no useCallback is needed to pass one down.
const MemoRow = memo(Row)

export function FixedTable() {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  return (
    <ul>
      {ids.map((id) => (
        <MemoRow key={id} id={id} isSelected={id === selectedId} onSelect={setSelectedId} />
      ))}
    </ul>
  )
}

// The broken table, compiled. No memo, no stable callback by hand. The
// compiler caches values per render, but not elements created per item
// inside .map, so this renders every row on every selection.
function CompiledRow({ id, isSelected, onSelect }: RowProps) {
  'use memo'
  trackRender('Row')
  return (
    <li>
      <button type="button" aria-pressed={isSelected} onClick={() => onSelect(id)}>
        row {id}
      </button>
    </li>
  )
}

export function CompiledTable() {
  'use memo'
  const [selectedId, setSelectedId] = useState<number | null>(null)
  return (
    <ul>
      {ids.map((id) => (
        <CompiledRow
          key={id}
          id={id}
          isSelected={id === selectedId}
          onSelect={(next) => setSelectedId(next)}
        />
      ))}
    </ul>
  )
}
