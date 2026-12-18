# 4. State, context and external stores

Every "which state library should we use" debate skips the question that decides it: **what kind of state is this?** There are roughly four kinds, and they want different tools.

| Kind | Example | Where it belongs |
|---|---|---|
| Local UI state | is this dropdown open, the text in this input | `useState` in the component that uses it |
| Shared UI state | theme, sidebar collapsed, current user | context, or a small store |
| Server state | the list of orders, a user's profile | a server-cache library (TanStack Query, SWR, your framework's loader) |
| URL state | filters, selected tab, pagination | the URL |

Most apps that feel like they need Redux have server state stored as client state. Once the server cache owns orders and profiles, the "global state" that's left is usually a handful of values. Context handles that fine, if you know how it propagates.

## How context propagates

When a provider's `value` changes (by `Object.is`), **every component that reads that context re-renders**. It doesn't matter which field of the value it reads. `memo` doesn't stop it either: context bypasses props and reaches consumers directly.

That makes two mistakes very cheap to make: a value object rebuilt on every render, and one context holding things that change at very different rates.

> React 19 lets you write `<ThemeContext value="dark">` instead of `<ThemeContext.Provider>`, and read context with `use(ThemeContext)`. `use` can be called conditionally, unlike `useContext`. The examples below use both.

---

## 4.1 One context, everything re-renders

**Symptom.** Adding an item to the cart re-renders the logo, the nav, the footer, everything that reads "the app context".

```tsx
function AppProvider({ children }: { children: ReactNode }) {
  const [cartCount, setCartCount] = useState(0)
  const value = { theme: 'light', cartCount, addToCart: () => setCartCount((n) => n + 1) }
  return <AppContext value={value}>{children}</AppContext>
}

function Logo() {
  const { theme } = useApp()   // only reads theme
  ...
}
```

**Why.** Two problems stacked. `value` is a new object on every provider render, so it always counts as changed. And even if you memoized it, it changes whenever `cartCount` does, and `Logo` subscribes to the whole object.

**Fix.** Split contexts by how often they change, and keep functions in their own stable context:

```tsx
const ThemeContext = createContext<'light' | 'dark'>('light')
const CartCountContext = createContext(0)
const CartActionsContext = createContext<CartActions | null>(null)

function Provider({ children }: { children: ReactNode }) {
  const [cartCount, setCartCount] = useState(0)
  const actions = useMemo(() => ({ addToCart: () => setCartCount((n) => n + 1) }), [])
  return (
    <ThemeContext value="light">
      <CartActionsContext value={actions}>
        <CartCountContext value={cartCount}>{children}</CartCountContext>
      </CartActionsContext>
    </ThemeContext>
  )
}
```

Components that only fire actions (an "add" button deep in a product card) read `CartActionsContext` and never re-render on count changes.

**Proof.** Three items added. Broken: `Logo` renders 4 times. Fixed: once. A "quick add" button that reads only `CartActionsContext` renders once while it adds two items.

**When not to.** Don't split a context into ten for a value that changes once per session, like the current user. The problem is frequency multiplied by the number of consumers. A theme that changes when someone clicks a toggle is fine in any shape.

Code: [`src/ch04-state/01-context-fan-out`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch04-state/01-context-fan-out)

---

## 4.2 Hot state: subscribe to a slice

Context can't do "re-render only if the field I read changed". For state that updates often and has many readers, like live prices, cursor positions or a collaborative document, you want a store with selectors. Zustand, Redux and Jotai all work this way, and all of them sit on the same React primitive: `useSyncExternalStore`.

It's worth writing once to see there's no magic:

```ts
export function createStore<State>(initial: State) {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    getState: () => state,
    setState: (update: (s: State) => State) => {
      state = update(state)
      for (const listener of listeners) listener()
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

export function useStore<State, Selected>(store: Store<State>, selector: (s: State) => Selected) {
  return useSyncExternalStore(store.subscribe, () => selector(store.getState()))
}
```

On every store change React calls the snapshot function for each subscriber and re-renders only the ones whose result changed by `Object.is`.

```tsx
function Ticker({ symbol }: { symbol: string }) {
  const price = useStore(priceStore, (prices) => prices[symbol])
  return <li>{symbol} {price}</li>
}
```

**Proof.** Three tickers, NVDA updates twice. NVDA renders 3 times, AAPL and MSFT once each.

### The trap: selectors that build new objects

```tsx
const { price, change } = useStore(priceStore, (s) => ({ price: s[symbol], change: ... }))
```

That selector returns a new object every call. React calls the snapshot function more than once to check the store hasn't moved, and a new value each time looks like a store that never settles. React logs "The result of getSnapshot should be cached to avoid an infinite loop", then it hits exactly that: "Maximum update depth exceeded". The test `unstable-selector.test.tsx` reproduces both. In Zustand the same mistake shows up as the same loop, or as a component that re-renders on every store update.

Select primitives, call the hook twice, or use your library's shallow-equality helper (`useShallow` in Zustand).

**`useSyncExternalStore` vs `useEffect` + `useState`.** Subscribing in an effect and copying into state works until concurrent rendering. During a transition React can render part of the tree, yield, and continue. If the store changes in between, half the tree shows the old value and half the new one ("tearing"). `useSyncExternalStore` is how React guarantees one consistent snapshot per render. Any time you subscribe to something mutable outside React, use it.

Code: [`src/ch04-state/02-external-store`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch04-state/02-external-store)

---

## 4.3 Server state is not your state

No example for this one, because the fix is a library. The rule: **treat data that lives on a server as a cache.** It goes stale, other users change it, and two components asking for it should share one request.

Putting it in `useState` or a global store means writing yourself: loading and error flags, race handling (section 2.2), dedup, refetch on focus, invalidation after mutations, and pagination. TanStack Query, SWR or your framework's data layer already do that. With React Server Components (Next.js and similar), a lot of it moves to the server entirely, and the client never holds it as state at all.

When you review a PR that adds a `useEffect` + `fetch` + `useState` trio, that's the conversation to have.

---

## Before you move on

Name the kind of state before you pick a tool. Server data goes to a server cache, URL-shaped state goes in the URL, and what's left is usually small. Context is fine for it if you split by change frequency. For hot shared state, use a selector store and keep selectors returning stable values.

Next: [Concurrent rendering, Suspense and Activity](./05-concurrent-rendering.md)
