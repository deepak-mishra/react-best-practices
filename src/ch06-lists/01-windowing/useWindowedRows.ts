import { useState } from 'react'

type Options = { rowCount: number; rowHeight: number; viewportHeight: number; overscan?: number }

type Window = {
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
}: Options): Window {
  const [scrollTop, setScrollTop] = useState(0)
  const first = Math.floor(scrollTop / rowHeight)
  const visible = Math.ceil(viewportHeight / rowHeight)
  const startIndex = Math.max(0, first - overscan)
  const endIndex = Math.min(rowCount, first + visible + overscan)
  return {
    startIndex,
    endIndex,
    totalHeight: rowCount * rowHeight,
    offsetTop: startIndex * rowHeight,
    onScroll: (event) => setScrollTop(event.currentTarget.scrollTop),
  }
}
