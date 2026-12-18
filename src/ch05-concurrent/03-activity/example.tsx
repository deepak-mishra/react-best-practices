import { Activity, useState } from 'react'

function Composer() {
  const [draft, setDraft] = useState('')
  return <textarea aria-label="draft" value={draft} onChange={(e) => setDraft(e.target.value)} />
}

type Tab = 'compose' | 'inbox'

function TabBar({ onSelect }: { onSelect: (tab: Tab) => void }) {
  return (
    <nav>
      <button type="button" onClick={() => onSelect('compose')}>
        compose
      </button>
      <button type="button" onClick={() => onSelect('inbox')}>
        inbox
      </button>
    </nav>
  )
}

// Broken: conditional rendering unmounts the composer. Switch tabs and the
// half-written email is gone. The usual patch is lifting the draft into a
// global store, which spreads one component's state across the app.
export function BrokenMail() {
  const [tab, setTab] = useState<Tab>('compose')
  return (
    <div>
      <TabBar onSelect={setTab} />
      {tab === 'compose' ? <Composer /> : <p>inbox</p>}
    </div>
  )
}

// Fixed (React 19.2+): Activity hides the subtree with display: none, keeps
// its state, and unmounts its effects while hidden so it stops doing work.
export function FixedMail() {
  const [tab, setTab] = useState<Tab>('compose')
  return (
    <div>
      <TabBar onSelect={setTab} />
      <Activity mode={tab === 'compose' ? 'visible' : 'hidden'}>
        <Composer />
      </Activity>
      {tab === 'inbox' && <p>inbox</p>}
    </div>
  )
}
