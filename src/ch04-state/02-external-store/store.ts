import { useSyncExternalStore } from 'react'

// About 25 lines is all a selector store needs. Zustand is this idea plus
// middleware and devtools. Writing it once is the fastest way to understand
// what you are buying.
export type Store<State> = {
  getState: () => State
  setState: (update: (state: State) => State) => void
  subscribe: (listener: () => void) => () => void
}

export function createStore<State>(initial: State): Store<State> {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    getState: () => state,
    setState: (update) => {
      state = update(state)
      for (const listener of listeners) listener()
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

// React re-renders only when the selected value changes by Object.is. That
// is the whole trick, and also the whole trap: a selector that builds a new
// object or array every call never compares equal.
export function useStore<State, Selected>(
  store: Store<State>,
  selector: (state: State) => Selected,
): Selected {
  return useSyncExternalStore(store.subscribe, () => selector(store.getState()))
}
