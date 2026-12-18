import { type ComponentType, useState } from 'react'
import { BrokenPage, FixedPage } from '../ch01-rendering/01-move-state-down/example'
import { TodoList } from '../ch01-rendering/02-index-keys/example'
import { BrokenForm, FixedForm } from '../ch01-rendering/03-component-inside-component/example'
import { BrokenDashboard, FixedDashboard } from '../ch03-memoization/01-memo-inline-props/example'
import { BrokenPanel, FixedPanel } from '../ch03-memoization/02-memo-children/example'
import { BrokenShop, FixedShop } from '../ch04-state/01-context-fan-out/example'
import { BrokenSearch, FixedSearch } from '../ch05-concurrent/01-deferred-value/example'
import { BrokenMail, FixedMail } from '../ch05-concurrent/03-activity/example'
import { BrokenOrders, FixedOrders } from '../ch06-lists/01-windowing/example'
import { BrokenTable, FixedTable } from '../ch06-lists/02-row-selection/example'
import {
  BrokenForm as BrokenSettingsForm,
  FixedForm as FixedSettingsForm,
} from '../ch07-actions/03-uncontrolled-forms/example'

type Case = { id: string; title: string; Broken: ComponentType; Fixed: ComponentType }

const logSubmit = (values: Record<string, string>) => console.info('submitted', values)

const cases: Case[] = [
  { id: '1.1', title: 'State too high up', Broken: BrokenPage, Fixed: FixedPage },
  {
    id: '1.2',
    title: 'Index as key',
    Broken: () => <TodoList keyBy="index" />,
    Fixed: () => <TodoList keyBy="id" />,
  },
  { id: '1.3', title: 'Component inside component', Broken: BrokenForm, Fixed: FixedForm },
  {
    id: '3.1',
    title: 'memo with inline props',
    Broken: BrokenDashboard,
    Fixed: () => <FixedDashboard accent="teal" />,
  },
  { id: '3.2', title: 'memo with children', Broken: BrokenPanel, Fixed: FixedPanel },
  { id: '4.1', title: 'Context fan-out', Broken: BrokenShop, Fixed: FixedShop },
  { id: '5.1', title: 'Typing lag (throttle CPU 4x)', Broken: BrokenSearch, Fixed: FixedSearch },
  { id: '5.3', title: 'Activity keeps state', Broken: BrokenMail, Fixed: FixedMail },
  { id: '6.1', title: 'Windowing 10,000 rows', Broken: BrokenOrders, Fixed: FixedOrders },
  { id: '6.2', title: 'Row selection', Broken: BrokenTable, Fixed: FixedTable },
  {
    id: '7.3',
    title: 'Controlled vs uncontrolled form',
    Broken: () => <BrokenSettingsForm onSubmit={logSubmit} />,
    Fixed: () => <FixedSettingsForm onSubmit={logSubmit} />,
  },
]

export function App() {
  const [selectedId, setSelectedId] = useState(cases[0]?.id)
  const selected = cases.find((c) => c.id === selectedId) ?? cases[0]
  if (!selected) return null

  return (
    <div className="playground">
      <nav>
        <h1>Playground</h1>
        <p>Open the React DevTools Profiler and compare both sides.</p>
        <ul>
          {cases.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={c.id === selected.id ? 'active' : undefined}
                aria-current={c.id === selected.id ? 'page' : undefined}
                onClick={() => setSelectedId(c.id)}
              >
                {c.id} {c.title}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <main>
        <section>
          <h2>Broken</h2>
          <selected.Broken key={`${selected.id}-broken`} />
        </section>
        <section>
          <h2>Fixed</h2>
          <selected.Fixed key={`${selected.id}-fixed`} />
        </section>
      </main>
    </div>
  )
}
