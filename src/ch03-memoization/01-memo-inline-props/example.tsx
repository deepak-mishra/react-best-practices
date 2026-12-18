import { memo, useCallback, useMemo, useState } from 'react'
import { trackRender } from '../../shared/render-count'

type ChartProps = { options: { color: string }; onPointClick: (index: number) => void }

const Chart = memo(function Chart({ options, onPointClick }: ChartProps) {
  trackRender('Chart')
  return (
    <button type="button" data-color={options.color} onClick={() => onPointClick(0)}>
      point
    </button>
  )
})

// Broken: memo compares props with Object.is. A fresh object literal and a
// fresh arrow function on every render are never equal to last time, so memo
// does the comparison work and then renders anyway. Worse than no memo.
export function BrokenDashboard() {
  const [ticks, setTicks] = useState(0)
  return (
    <div>
      <button type="button" onClick={() => setTicks((n) => n + 1)}>
        tick {ticks}
      </button>
      <Chart options={{ color: 'teal' }} onPointClick={(index) => console.info(index)} />
    </div>
  )
}

// Fixed: hoist what never changes, memoize what depends on render values.
const chartOptions = { color: 'teal' }

export function FixedDashboard() {
  const [ticks, setTicks] = useState(0)
  const [accent] = useState('teal')
  const options = useMemo(() => ({ color: accent }), [accent])
  const onPointClick = useCallback((index: number) => console.info(index), [])
  return (
    <div>
      <button type="button" onClick={() => setTicks((n) => n + 1)}>
        tick {ticks}
      </button>
      <Chart options={options} onPointClick={onPointClick} />
      <Chart options={chartOptions} onPointClick={onPointClick} />
    </div>
  )
}
