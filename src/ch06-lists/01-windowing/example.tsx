import { useWindowedRows } from './useWindowedRows'

const ROW_HEIGHT = 32
const VIEWPORT_HEIGHT = 320

export const rows = Array.from({ length: 10_000 }, (_, i) => `order #${i}`)

// Broken: 10,000 <li> elements. The render is slow, but the real cost is
// the DOM: layout, style recalculation and memory for rows nobody can see.
export function BrokenOrders() {
  return (
    <ul className="orders">
      {rows.map((row) => (
        <li key={row}>{row}</li>
      ))}
    </ul>
  )
}

// Fixed: render the ~10 visible rows plus a few on each side, inside a
// spacer that keeps the scrollbar honest. The geometry (height, translate)
// is computed at runtime, which is the one legit use of inline style.
export function FixedOrders() {
  const view = useWindowedRows({
    rowCount: rows.length,
    rowHeight: ROW_HEIGHT,
    viewportHeight: VIEWPORT_HEIGHT,
  })
  return (
    <section
      className="orders-viewport"
      aria-label="Orders"
      // A scrollable region must be reachable by keyboard, or keyboard users
      // can't scroll it (axe rule: scrollable-region-focusable).
      // biome-ignore lint/a11y/noNoninteractiveTabindex: focusable scroll container is intentional
      tabIndex={0}
      style={{ height: VIEWPORT_HEIGHT }}
      onScroll={view.onScroll}
    >
      <div style={{ height: view.totalHeight }}>
        <ul style={{ transform: `translateY(${view.offsetTop}px)` }}>
          {rows.slice(view.startIndex, view.endIndex).map((row, offset) => (
            <li
              key={row}
              aria-setsize={rows.length}
              aria-posinset={view.startIndex + offset + 1}
              style={{ height: ROW_HEIGHT }}
            >
              {row}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
