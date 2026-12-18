# 2. Effects

An effect is for **synchronizing your component with something outside React**: a socket, a subscription, a DOM API, a third-party widget, a timer. That's the whole job description. If both ends of the sync are React state, you don't need an effect, you need a calculation.

Most effect bugs come from treating `useEffect` as "run this when X changes", a lifecycle hook with a filter. React means something stricter. The dependency array lists every reactive value the effect reads, and React re-runs the effect whenever any of them changes. The code picks the dependencies. The linter only checks you wrote them down.

So when an effect fires too often, change the code so it stops needing that dependency. Deleting it from the array just hides the bug.

## The lifecycle, precisely

- After a commit, if any dependency changed (compared with `Object.is`), React runs the previous effect's **cleanup**, then the new **setup**.
- On unmount, React runs the last cleanup.
- In development under `<StrictMode>`, React mounts, unmounts and mounts every component once more on the first mount, so you see setup, cleanup, setup. Production doesn't do this.

Keep that order in mind. Every section below is a consequence of it.

---

## 2.1 Object and function dependencies

**Symptom.** A chat component reconnects on every keystroke in its own message box.

```tsx
const options = { roomId, serverUrl: 'wss://chat.example' }
useEffect(() => connect(options), [options])
```

**Why.** `options` is a new object every render. `Object.is(oldOptions, newOptions)` is `false`, so React sees a changed dependency and runs cleanup plus setup on every render. Same for functions declared in the component body.

**Fix.** Depend on primitives and build the object inside the effect:

```tsx
useEffect(() => connect({ roomId, serverUrl: 'wss://chat.example' }), [roomId, connect])
```

`connect` comes from props, so it's a dependency too. If the parent passes a stable function (a module-level import, or one it memoized), it never triggers a re-run.

If the object really has to exist outside the effect, because a child needs it too, memoize it on the values it's built from: `useMemo(() => ({ roomId, serverUrl: 'wss://chat.example' }), [roomId])`.

**Proof.** Typing "hi there" (8 characters): 9 connections in the broken version, 1 in both fixed versions.

**When not to.** If an object comes from props and the parent doesn't memoize it, you can't fix it from inside the child. Destructure the primitive fields you actually use and depend on those.

Code: [`src/ch02-effects/01-object-dependency`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch02-effects/01-object-dependency)

---

## 2.2 Fetch race conditions

**Symptom.** You click user 1, then quickly user 2. The page shows "User 2" in the heading and user 1's data underneath.

```tsx
useEffect(() => {
  fetchUser(userId).then(setName)
}, [userId])
```

**Why.** Two effects ran and started two requests. Nothing guarantees they finish in order. If request 2 answers first and request 1 answers late, the last `setName` call wins, and it's the stale one.

**Fix.** Use the cleanup. It runs before the next effect, so it can mark the previous request as obsolete:

```tsx
const [loaded, setLoaded] = useState<{ userId: string; name: string } | null>(null)

useEffect(() => {
  const controller = new AbortController()
  let ignore = false
  fetchUser(userId, controller.signal).then(
    (name) => {
      if (!ignore) setLoaded({ userId, name })
    },
    (error: unknown) => {
      if (!controller.signal.aborted) throw error
    },
  )
  return () => {
    ignore = true
    controller.abort()
  }
}, [userId, fetchUser])

return <p>{loaded?.userId === userId ? loaded.name : 'loading'}</p>
```

`abort()` cancels the network request so you stop paying for it, and makes `fetch` reject with an `AbortError`, which the second `.then` argument swallows so it doesn't surface as an unhandled rejection. The `ignore` flag handles anything that resolves anyway, like a promise that ignores the signal or a cached result. Storing which user the data belongs to closes the last gap: while user 2 loads, the screen says "loading" instead of user 1's name.

**Proof.** The test uses a fake server that answers request 2 first and request 1 second. Broken ends on "Alice", the wrong user. Fixed ends on "Bob". A second test switches users after user 1 has loaded: broken keeps showing "Alice" under user 2, fixed shows "loading".

**When not to.** If you're writing this by hand more than twice, stop and use a data library (TanStack Query, SWR, your framework's loader). They handle races, caching, dedup and retries, and they're the right answer for server state anyway (chapter 4). Know the pattern so you can review it; don't reinvent it in every component.

Code: [`src/ch02-effects/02-fetch-race`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch02-effects/02-fetch-race)

---

## 2.3 Derived state in an effect

**Symptom.** A count or a filtered list flickers, or a component renders twice for every change.

```tsx
const [remaining, setRemaining] = useState(0)
useEffect(() => {
  setRemaining(items.filter((item) => !item.done).length)
}, [items])
```

**Why.** The render with new `items` commits first with the old `remaining`. Then the effect runs, sets state, and React renders again. Two renders per change, and for one commit the screen shows numbers that don't match the data.

**Fix.** If you can compute it from props and state, compute it while rendering:

```tsx
const remaining = items.filter((item) => !item.done).length
```

Only wrap it in `useMemo` if it's measurably slow. Filtering a few hundred items isn't.

**Proof.** Broken: 2 renders on mount, and the first one rendered "0 left". Fixed: 1 render, "1 left" from the start.

**When not to.** There's no good version of the broken pattern. The same rule covers its relatives: "reset state when a prop changes" is a key (section 1.4), and "notify the parent when state changes" belongs in the event handler that changed the state.

Code: [`src/ch02-effects/03-derived-state`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch02-effects/03-derived-state)

---

## 2.4 Stale closures

**Symptom.** A counter driven by `setInterval` goes 0, 1, 1, 1, 1.

```tsx
useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000)
  return () => clearInterval(id)
}, [])
```

**Why.** Each render has its own `count`. The effect ran once, during the first render, and its callback captured that render's `count`, which is 0. Every tick computes `0 + 1`.

Adding `count` to the dependencies "works" but tears down and recreates the interval every second, which drifts and is wasteful.

**Fix.** Ask React for the current value with the updater form:

```tsx
setCount((current) => current + 1)
```

The effect no longer reads `count`, so it doesn't depend on it, and the interval lives for the lifetime of the component.

**Proof.** With fake timers, after 5 seconds the broken ticker shows 1 and the fixed one shows 5.

**When not to.** The updater only helps when the new state depends on the old state of the *same* variable. When the callback needs some other fresh value, like a prop or another piece of state, you're in section 2.5.

Code: [`src/ch02-effects/04-stale-closure`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch02-effects/04-stale-closure)

---

## 2.5 Non-reactive logic: `useEffectEvent`

Available since React 19.2.

**Symptom.** Switching between light and dark mode drops the chat connection and reconnects.

```tsx
useEffect(() => {
  return api.connect(roomId, () => api.notify('connected', theme))
}, [roomId, theme])
```

**Why.** `theme` is only used to style a notification when the connection opens. But the effect reads it, so it has to be a dependency, and changing it re-runs the effect. The linter is right and the behavior is wrong. The callback is an *event* that happens to be fired from an effect. It wants the latest `theme`; it doesn't want to react to it.

Before 19.2 people worked around this with a ref that mirrored `theme`, or by silencing the linter. Both work until someone edits the code.

**Fix.**

```tsx
const onConnected = useEffectEvent(() => api.notify('connected', theme))

useEffect(() => {
  return api.connect(roomId, () => onConnected())
}, [roomId])
```

`onConnected` always sees the latest committed `theme`, and it isn't a dependency.

**Proof.** The test renders with `light`, switches to `dark`, then changes the room. Broken: connect, disconnect and connect again on the theme change. Fixed: the theme change does nothing, the room change reconnects, and the notification for the new room says `dark`.

**When not to.** Don't use it to hide a dependency you should react to. If changing `roomId` must reconnect, `roomId` stays in the array. Effect events can only be called from inside effects, not during render and not passed to children, and they have no stable identity. The linter enforces this.

Code: [`src/ch02-effects/05-effect-event`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch02-effects/05-effect-event)

---

## 2.6 "My effect runs twice"

**Symptom.** In development every effect runs twice on mount. Analytics events double, subscriptions double, a POST fires twice.

**Why.** That's `<StrictMode>` doing its job. In development it mounts, unmounts and mounts every component once more, to prove your effects clean up after themselves. If setup, cleanup, setup behaves differently from a single setup, you have a bug that production will hit the first time the component remounts: route change, `key` change, Fast Refresh, `<Activity>` hiding and showing it.

```tsx
useEffect(() => {
  subscriptions.add(id)
}, [id])
```

**Fix.** Every setup gets a cleanup that undoes it.

```tsx
useEffect(() => {
  subscriptions.add(id)
  return () => subscriptions.remove(id)
}, [id])
```

**Proof.** Under `StrictMode`, broken leaves `['prices', 'prices']`; fixed leaves `['prices']`.

**When not to.** Some things can't be undone, like "send this analytics event once per page view" or "POST this order". Those don't belong in an effect that runs on mount at all. Put them in the event handler that caused them (the click that placed the order), or guard at the module level for once-per-app work. Don't turn StrictMode off to make the symptom go away.

Code: [`src/ch02-effects/06-strict-mode`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch02-effects/06-strict-mode)

---

## Before you move on

Ask of every effect: what outside thing is this syncing with? If the honest answer is "other React state", delete the effect and compute the value. If there is an outside thing, write the cleanup first. It's the part that handles races, StrictMode and remounts, and it's the part that gets skipped.

Next: [Memoization and the React Compiler](./03-memoization.md)
