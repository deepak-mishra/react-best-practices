import { useCallback, useEffect, useState } from 'react'

export type Size = { width: number; height: number }

// Broken: returns a new object every render. Any effect or memo that
// depends on the result re-runs on every render, even when nothing moved.
export function useViewportBroken(read: () => Size): Size {
  const [size, setSize] = useState(read)
  useEffect(() => {
    const onResize = () => setSize(read())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [read])
  return { width: size.width, height: size.height }
}

// Fixed: return the state object itself. It only changes identity when
// setSize gives it a new value.
export function useViewport(read: () => Size): Size {
  const [size, setSize] = useState(read)
  useEffect(() => {
    const onResize = () => setSize(read())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [read])
  return size
}

type ChartProps = { read: () => Size; onLayout: (size: Size) => void }

// Two charts, identical except for the hook they call. The hover toggle is
// an unrelated state change that re-renders the chart.
export function BrokenChart({ read, onLayout }: ChartProps) {
  const size = useViewportBroken(read)
  const [hovered, setHovered] = useState(false)
  useEffect(() => onLayout(size), [size, onLayout])
  return (
    <button type="button" onClick={() => setHovered((h) => !h)}>
      {hovered ? 'hovered' : 'idle'} {size.width}
    </button>
  )
}

export function FixedChart({ read, onLayout }: ChartProps) {
  const size = useViewport(read)
  const [hovered, setHovered] = useState(false)
  useEffect(() => onLayout(size), [size, onLayout])
  return (
    <button type="button" onClick={() => setHovered((h) => !h)}>
      {hovered ? 'hovered' : 'idle'} {size.width}
    </button>
  )
}

// Custom hooks share logic, not state. Each call gets its own useState.
// The toggle function is stable too, so it's safe in a dependency array or
// as a prop to a memoized child.
export function useToggle(initial = false): [boolean, () => void] {
  const [on, setOn] = useState(initial)
  const toggle = useCallback(() => setOn((v) => !v), [])
  return [on, toggle]
}

export function TwoSwitches() {
  const [wifi, toggleWifi] = useToggle()
  const [bluetooth, toggleBluetooth] = useToggle()
  return (
    <>
      <button type="button" aria-pressed={wifi} onClick={toggleWifi}>
        wifi
      </button>
      <button type="button" aria-pressed={bluetooth} onClick={toggleBluetooth}>
        bluetooth
      </button>
    </>
  )
}
