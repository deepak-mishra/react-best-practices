import { useEffect, useMemo, useState } from 'react'

type Options = { roomId: string; serverUrl: string }

export type Connector = (options: Options) => () => void

type Props = { roomId: string; connect: Connector }

// Broken: options is a new object on every render. Object.is says it changed,
// so the effect tears down and reconnects on every keystroke in the message
// box, even though roomId never moved.
export function BrokenChat({ roomId, connect }: Props) {
  const [message, setMessage] = useState('')
  const options = { roomId, serverUrl: 'wss://chat.example' }
  // biome-ignore lint/correctness/useExhaustiveDependencies: the unstable object dependency is the bug being demonstrated
  useEffect(() => connect(options), [options, connect])
  return <input aria-label="message" value={message} onChange={(e) => setMessage(e.target.value)} />
}

// Fixed: depend on the primitives and build the object inside the effect.
export function FixedChat({ roomId, connect }: Props) {
  const [message, setMessage] = useState('')
  useEffect(() => connect({ roomId, serverUrl: 'wss://chat.example' }), [roomId, connect])
  return <input aria-label="message" value={message} onChange={(e) => setMessage(e.target.value)} />
}

// Also fine when the object has to exist outside the effect: memoize it on
// the primitives it is made from.
export function MemoChat({ roomId, connect }: Props) {
  const [message, setMessage] = useState('')
  const options = useMemo(() => ({ roomId, serverUrl: 'wss://chat.example' }), [roomId])
  useEffect(() => connect(options), [options, connect])
  return <input aria-label="message" value={message} onChange={(e) => setMessage(e.target.value)} />
}
