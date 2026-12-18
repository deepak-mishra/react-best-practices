import { useEffect, useState } from 'react'
import { trackRender } from '../../shared/render-count'

type User = { id: string; name: string }

type EditorProps = { user: User }

// Broken: the draft is seeded from props once. Switch user and you're
// editing Alice's draft on Bob's profile. The usual patch is an effect that
// copies props into state, which renders the stale draft first and fixes it
// one commit later.
export function Editor({ user }: EditorProps) {
  const [draft, setDraft] = useState(user.name)
  return (
    <input aria-label="display name" value={draft} onChange={(e) => setDraft(e.target.value)} />
  )
}

export function PatchedEditor({ user }: EditorProps) {
  const [draft, setDraft] = useState(user.name)
  trackRender(`PatchedEditor ${user.name} showed ${draft}`)
  useEffect(() => {
    setDraft(user.name)
  }, [user.name])
  return (
    <input aria-label="display name" value={draft} onChange={(e) => setDraft(e.target.value)} />
  )
}

// Fixed: tell React this is a different editor. A new key means a fresh
// component instance with fresh state. No effect, no stale frame.
export function ProfilePage({ user }: EditorProps) {
  return <Editor key={user.id} user={user} />
}
