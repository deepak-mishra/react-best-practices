import { useState } from 'react'

type Options = { rowCount: number; rowHeight: number; viewportHeight: number; overscan?: number }

type RowWindow = {
  startIndex: number
  endIndex: number
  totalHeight: number
  offsetTop: number
  onScroll: (event: React.UIEvent<HTMLElement>) => void
}

const DEFAULT_OVERSCAN = 5

// Fixed-height windowing in 20 lines. Real libraries (TanStack Virtual,
// react-window) add variable heights, measurement and horizontal lists.
// You should use one of them; you should also know it's this simple inside.
export function useWindowedRows({
  rowCount,
  rowHeight,
  viewportHeight,
  overscan = DEFAULT_OVERSCAN,
}: Options): RowWindow {
  // Store the first visible row, not scrollTop. Scrolling within a row then
  // sets the same number and React skips the render.
  const [first, setFirst] = useState(0)
  const visible = Math.ceil(viewportHeight / rowHeight)
  const startIndex = Math.max(0, first - overscan)
  const endIndex = Math.min(rowCount, first + visible + overscan)
  return {
    startIndex,
    endIndex,
    totalHeight: rowCount * rowHeight,
    offsetTop: startIndex * rowHeight,
    onScroll: (event) => setFirst(Math.floor(event.currentTarget.scrollTop / rowHeight)),
  }
}
