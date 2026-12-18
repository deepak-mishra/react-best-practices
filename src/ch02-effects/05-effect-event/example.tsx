import { useEffect, useEffectEvent } from 'react'

export type ChatApi = {
  connect: (roomId: string, onConnected: () => void) => () => void
  notify: (text: string, theme: string) => void
}

type Props = { roomId: string; theme: 'light' | 'dark'; api: ChatApi }

// Broken: theme is only read inside the "connected" callback, but because
// the effect reads it, it has to be a dependency. Toggle dark mode and you
// drop and rebuild the socket.
export function BrokenRoom({ roomId, theme, api }: Props) {
  useEffect(() => {
    return api.connect(roomId, () => api.notify('connected', theme))
  }, [roomId, theme, api])
  return <h1>{roomId}</h1>
}

// Fixed (React 19.2+): the notification is an event that happens to be fired
// from an effect. useEffectEvent reads the latest theme without making the
// effect depend on it.
export function FixedRoom({ roomId, theme, api }: Props) {
  const onConnected = useEffectEvent(() => api.notify('connected', theme))
  useEffect(() => {
    return api.connect(roomId, () => onConnected())
  }, [roomId, api])
  return <h1>{roomId}</h1>
}
