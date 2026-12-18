import { memo, type ReactNode, useState } from 'react'
import { trackRender } from '../../shared/render-count'

const Card = memo(function Card({ children }: { children: ReactNode }) {
  trackRender('Card')
  return <section>{children}</section>
})

// Broken: <strong>Revenue</strong> is React.createElement(...), a new object
// every render. children is just a prop, so memo sees a change every time.
export function BrokenPanel() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <button type="button" onClick={() => setCount((n) => n + 1)}>
        refresh {count}
      </button>
      <Card>
        <strong>Revenue</strong>
      </Card>
    </div>
  )
}

// Fixed: create the element once. In real code the better fix is usually
// to stop memoizing Card and push the state change somewhere else (see
// chapter 1), but when you need memo, this is why it "doesn't work".
const revenueTitle = <strong>Revenue</strong>

export function FixedPanel() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <button type="button" onClick={() => setCount((n) => n + 1)}>
        refresh {count}
      </button>
      <Card>{revenueTitle}</Card>
    </div>
  )
}
