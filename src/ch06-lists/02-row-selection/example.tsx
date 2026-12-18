import { memo, useCallback, useState } from 'react'
import { trackRender } from '../../shared/render-count'

const ids = Array.from({ length: 1_000 }, (_, i) => i)

type RowProps = { id: number; isSelected: boolean; onSelect: (id: number) => void }

function Row({ id, isSelected, onSelect }: RowProps) {
  trackRender('Row')
  return (
    <li data-selected={isSelected}>
      <button type="button" onClick={() => onSelect(id)}>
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
// change now flips exactly two rows: the old one and the new one.
const MemoRow = memo(Row)

export function FixedTable() {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const onSelect = useCallback((next: number) => setSelectedId(next), [])
  return (
    <ul>
      {ids.map((id) => (
        <MemoRow key={id} id={id} isSelected={id === selectedId} onSelect={onSelect} />
      ))}
    </ul>
  )
}
