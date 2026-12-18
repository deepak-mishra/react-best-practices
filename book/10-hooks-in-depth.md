# 10. Hooks in depth

Most hook bugs come from treating hooks like functions that "do something". They don't. A hook call is a **lookup**: React keeps a list of hook slots for each component instance, and every call in your component reads the next slot in that list. `useState` doesn't create state on the second render. It finds the state that's already in slot 0.

Hold on to that model and the Rules of Hooks stop being rules you memorize. They follow from it. Most of the gotchas in this chapter follow from it too.

This chapter is current to React 19.3. Hooks covered in depth elsewhere get a pointer, not a repeat.

## Every hook in React 19.3

| Hook | Use it for | Since | Covered in |
|---|---|---|---|
| `useState` | values the screen shows | 16.8 | 10.2 |
| `useReducer` | state with several fields that change together | 16.8 | 10.2 |
| `useRef` | values the screen doesn't show, DOM nodes | 16.8 | 10.3 |
| `useEffect` | syncing with something outside React | 16.8 | chapter 2, 10.4 |
| `useLayoutEffect` | measuring the DOM before the browser paints | 16.8 | 10.4 |
| `useInsertionEffect` | injecting `<style>` tags (CSS-in-JS libraries) | 18 | 10.4 |
| `useEffectEvent` | reading latest values in an effect without depending on them | 19.2 | 2.5 |
| `useMemo`, `useCallback` | keeping values and functions referentially stable | 16.8 | chapter 3 |
| `useContext` | reading context | 16.8 | chapter 4 |
| `use` | reading context or a promise, conditionally allowed | 19 | 10.6, 5.2 |
| `useId` | ids for labels and ARIA attributes | 18 | 10.5 |
| `useSyncExternalStore` | subscribing to a store outside React | 18 | 4.2 |
| `useTransition`, `useDeferredValue` | marking updates as non-urgent | 18 | chapter 5 |
| `useActionState` | state that results from an async action | 19 | 7.1 |
| `useOptimistic` | temporary state while an action is pending | 19 | 7.2 |
| `useFormStatus` (react-dom) | pending state of the parent form | 19 | 10.9 |
| `useImperativeHandle` | exposing a small API through a ref | 16.8 | 10.7 |
| `useDebugValue` | a label for your custom hook in DevTools | 16.8 | 10.8 |

---

## 10.1 Call order is identity

**Symptom.** A component works until a prop flips, then crashes with an error that makes no sense, like `Cannot read properties of undefined (reading 'length')`. The console shows "React has detected a change in the order of Hooks".

```tsx
function Toolbar({ isAdmin, audit }: Props) {
  const [label] = useState('Toolbar')
  if (isAdmin) {
    useEffect(() => audit('admin toolbar shown'), [audit])
  }
  const [theme] = useState('dark')
  ...
}
```

**Why.** Hooks have no names. On the first render, with `isAdmin` false, the list is `[state 'Toolbar', state 'dark']`. On the next render with `isAdmin` true the calls are state, effect, state. The effect reads slot 1, which holds the `'dark'` state, tries to treat it as an effect's dependency list, and crashes. Every hook after the conditional one is shifted by a slot. React can't tell you which variable broke, because it never knew their names. It only knows the count and the order changed.

**Fix.** Call every hook on every render, in the same order. Put the condition inside the hook:

```tsx
useEffect(() => {
  if (isAdmin) audit('admin toolbar shown')
}, [isAdmin, audit])
```

**Proof.** Broken: re-rendering with `isAdmin` throws a `TypeError` and logs the hook-order warning. Fixed: same render works and audits once.

The same model explains the other rules. No hooks in loops (the count would change with the data). No hooks after an early return (same problem). No hooks in event handlers (they don't run during render, so there's no slot to read). The one exception is `use`, covered in 10.6, which React doesn't track by position.

Turn on the hooks lint rules. With the React Compiler they matter more: code that breaks these rules either doesn't get compiled or keeps its bug.

Code: [`src/ch10-hooks/01-call-order`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch10-hooks/01-call-order)

---

## 10.2 `useState` and `useReducer`

`useState` returns a **snapshot**. During one render, `count` is a constant. Calling the setter doesn't change it. It queues an update for the *next* render. Four consequences, all tested:

### Repeated updates use the same snapshot

```tsx
setCount(count + 1)
setCount(count + 1)
setCount(count + 1)
```

That's `setCount(1)` three times. One click, the counter shows 1. The updater form queues functions, and each one gets the result of the previous:

```tsx
setCount((c) => c + 1)
```

Three of those show 3. Use the updater whenever the next state depends on the previous one.

### The initial value is evaluated every render

```tsx
const [draft, setDraft] = useState(loadDraft())   // runs every render
const [draft, setDraft] = useState(loadDraft)     // runs once
```

`useState` ignores its argument after mount, but `loadDraft()` is still a normal function call on every render. If it reads `localStorage` or parses JSON, you pay for that on every keystroke. Pass the function itself and React calls it once.

**Proof.** Three keystrokes: `loadDraft` runs 4 times with the call, once with the function.

### Mutation is invisible

```tsx
cart.items.push('book')
setCart(cart)
```

React compares the new value with `Object.is`. Same object, so React decides nothing changed and skips the render. The data changed and the screen didn't. Always create new objects and arrays: `setCart((c) => ({ ...c, items: [...c.items, 'book'] }))`.

**Proof.** After one "add", the mutating version still shows "0 items". The immutable one shows "1 items".

### Setting the same value is free

The flip side of the same rule. `setCount(0)` when `count` is already 0 is a no-op: React bails out, usually without even calling your component. (In some cases it calls the component once more before bailing out, but it won't render the children or commit.) You don't need `if (count !== 0)` guards around setters.

**Proof.** Two clicks on a reset button that sets the current value: the component rendered once, on mount.

### When to reach for `useReducer`

When several pieces of state change together, or the next state depends on more than one of them, a reducer puts every transition in one pure function you can unit test without React. `dispatch` is stable, so it can be passed down or used in effects without becoming a dependency problem. For one or two independent values, `useState` is simpler. Don't convert for its own sake.

Code: [`src/ch10-hooks/02-use-state`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch10-hooks/02-use-state)

---

## 10.3 `useRef`

A ref is a box React keeps between renders and never looks inside. Changing `ref.current` doesn't render anything.

**Symptom.** A click counter kept in a ref says "clicked 0 times" forever.

**Why.** The click updates the box, but nothing tells React to render, so the JSX keeps showing the value from the last render. Anything the screen shows is state.

**What refs are for.** Values the screen doesn't show:

- DOM nodes (`<input ref={inputRef} />`)
- timer and subscription handles
- the previous value of something, for comparisons in effects or handlers
- a flag like "has this already been sent"

```tsx
const timerId = useRef<ReturnType<typeof setInterval> | null>(null)

function start() {
  if (timerId.current) return
  timerId.current = setInterval(() => setElapsed((s) => s + 1), 1000)
}
```

**Proof.** Clicking start twice, waiting 3 seconds, stopping and waiting 3 more shows "3s": one interval, stopped cleanly.

**Don't read or write `ref.current` during render.** It makes the render depend on something React doesn't track, so the output can go stale, and it breaks under concurrent rendering and the compiler. The one allowed pattern is lazy initialization: `if (ref.current === null) ref.current = createExpensiveThing()`.

### Ref callbacks and their cleanup (React 19)

A ref callback can now return a cleanup function, like an effect:

```tsx
<p
  ref={(node) => {
    if (!node) return
    observer.observe(node)
    return () => observer.unobserve(node)
  }}
/>
```

**The gotcha:** that inline arrow is a new function on every render. React treats a new ref callback as a new ref, so it runs the old cleanup and calls the new one on **every render**. For an `IntersectionObserver` or a `ResizeObserver` that's an unobserve and observe on every keystroke anywhere above.

Make the callback stable with `useCallback(fn, [observer])`, or let the compiler do it.

**Proof.** Two re-renders and an unmount. Inline callback: observe and unobserve 3 times each. Stable callback: once each.

Code: [`src/ch10-hooks/03-use-ref`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch10-hooks/03-use-ref)

---

## 10.4 When effects run

There are three effect hooks. They differ only in **when** React runs them:

1. **Render** goes top-down: parent, then child.
2. **`useInsertionEffect`** runs first in the commit, before layout effects. It exists so CSS-in-JS libraries can inject `<style>` tags before anyone measures layout. Refs aren't attached yet, and you can't set state in it. Application code almost never needs it.
3. **`useLayoutEffect`** runs after the DOM is updated and **before the browser paints**. It blocks the paint until it finishes.
4. **`useEffect`** usually runs after the browser paints. For updates caused by a discrete input like a click, React may flush it before the paint so the result is consistent with the input.

Within each kind, children run before parents. A parent's effect can rely on its children's effects having run.

**Proof.** A parent with one child logs exactly: render parent, render child, insertion child, insertion parent, layout child, layout parent, effect child, effect parent.

### When `useLayoutEffect` is right

When you measure something and immediately change what's on screen because of it, like positioning a tooltip from the height of its content. With `useEffect` the browser paints the tooltip in the wrong place first, then your effect moves it, and the user sees a flicker. `useLayoutEffect` measures and re-renders before the first paint, so the wrong position is never shown.

Everything else goes in `useEffect`. Layout effects are synchronous and block the paint, so slow work there makes the page feel stuck. None of the three run during server rendering.

Code: [`src/ch10-hooks/04-effect-timing`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch10-hooks/04-effect-timing)

---

## 10.5 `useId`

**Symptom.** A form renders the same field component twice. Clicking the second label focuses the first input, and a screen reader announces the second input with no label.

```tsx
<label htmlFor="email">{label}</label>
<input id="email" type="email" />
```

**Why.** Two elements now have `id="email"`. The browser resolves `htmlFor` to the first one.

**Fix.**

```tsx
const id = useId()
<label htmlFor={id}>{label}</label>
<input id={id} type="email" />
```

`useId` gives each component instance its own id. It's derived from the component's position in the tree, so it matches between the server render and hydration. `Math.random()` or a module counter would differ and cause a hydration mismatch. In React 19.3 the generated ids contain no colons, so they also work unescaped in CSS selectors and `querySelector` (the test checks this).

**Proof.** With the hardcoded id, the "Personal email" label resolves to the first input. With `useId`, each label resolves to its own input and the ids differ.

**Not for list keys.** Keys must come from your data (chapter 1.2). An id generated during render isn't tied to the item.

Code: [`src/ch10-hooks/05-use-id`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch10-hooks/05-use-id)

---

## 10.6 `use`

`use` is the odd one out. It reads a context or unwraps a promise, and **it can be called conditionally**: inside an `if`, after an early return, in a loop. React doesn't track it by call order the way it tracks other hooks, so the ordering rule doesn't apply to it.

```tsx
function Price({ amount, isFree }: Props) {
  if (isFree) return <span>free</span>
  const currency = use(CurrencyContext)
  return <span>{amount} {currency}</span>
}
```

With `useContext` the read would have to come before the early return.

**Proof.** Inside an `INR` provider, the free item renders "free" and the paid one renders "42 INR".

**With promises**, `use` suspends until the promise settles and the nearest `<Suspense>` shows its fallback (chapter 5.2). Two rules:

- **The promise must be stable.** Create it in a loader, a Server Component, an event handler, or a cache, not in the render of the component that reads it. A new promise every render means suspending every render.
- **Don't wrap `use` in `try`/`catch`.** A rejected promise goes to the nearest error boundary. Handle errors there, or `.catch` the promise into a value before passing it down.

Code: [`src/ch10-hooks/06-use`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch10-hooks/06-use)

---

## 10.7 `useImperativeHandle` and refs as props

In React 19 a function component receives `ref` as a normal prop. `forwardRef` is no longer needed.

That makes it easy to hand a parent the raw DOM node, which is usually a mistake. Once a parent holds your `<input>`, it can restyle it, move it, or read its value directly, and you can't change your markup without breaking it. `useImperativeHandle` lets you expose verbs instead:

```tsx
export function SearchInput({ ref, label }: { ref?: Ref<SearchHandle>; label: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    clear: () => { if (inputRef.current) inputRef.current.value = '' },
  }), [])
  return <input ref={inputRef} aria-label={label} />
}
```

**Proof.** The parent focuses and clears the input through the handle, and the handle's only keys are `focus` and `clear`.

**When not to.** Imperative handles are for things that really are imperative: focus, scroll, play, measure. If you're exposing `setValue`, the value should be a prop.

Code: [`src/ch10-hooks/07-imperative-handle`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch10-hooks/07-imperative-handle)

---

## 10.8 Custom hooks

A custom hook is a function whose name starts with `use` and that calls other hooks. The prefix isn't decoration: the linter and the compiler use it to decide which rules apply.

### They share logic, not state

Two components calling `useToggle()` get two separate `useState` slots. A custom hook is code reuse, nothing more. To share *state*, lift it up, use context, or use a store (chapter 4).

```tsx
export function useToggle(initial = false): [boolean, () => void] {
  const [on, setOn] = useState(initial)
  const toggle = useCallback(() => setOn((v) => !v), [])
  return [on, toggle]
}
```

**Proof.** Two switches built on the same hook toggle independently.

### Return stable values

**Symptom.** An effect that depends on a custom hook's result re-runs on every render, even when nothing changed.

```tsx
function useViewport(read: () => Size): Size {
  const [size, setSize] = useState(read)
  ...
  return { width: size.width, height: size.height }   // new object every render
}
```

**Why.** The hook rebuilds the object on every call. Every consumer's effect, `useMemo` or `memo` that depends on it sees a new reference each time.

**Fix.** Return the state itself (`return size`). Its identity only changes when `setSize` gets a new value. If you have to build an object, memoize it. If you return functions, make them stable with `useCallback`, as `useToggle` above does, or let the compiler handle it.

**Proof.** Two unrelated re-renders: the layout effect runs 3 times with the rebuilt object, once with the state object.

### When not to write one

A custom hook that wraps one `useState` and hides it behind a name is indirection, not abstraction. Extract a hook when the same combination of state and effects shows up in a third place (rule of three), or when it gives a name to something hard, like a subscription with cleanup. Use `useDebugValue(label)` inside it if the DevTools view of its state isn't obvious.

Code: [`src/ch10-hooks/08-custom-hooks`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch10-hooks/08-custom-hooks)

---

## 10.9 `useFormStatus`

`useFormStatus` from `react-dom` gives a component the pending state of the form it's rendered in, with no props threaded through. It's made for submit buttons in a design system.

**Symptom.** You added `disabled={pending}` to the submit button and users can still double-submit.

```tsx
function Newsletter({ subscribe }: Props) {
  const { pending } = useFormStatus()
  return (
    <form action={subscribe}>
      <button type="submit" disabled={pending}>subscribe</button>
    </form>
  )
}
```

**Why.** `useFormStatus` reads the `<form>` **above** the component that calls it. This component renders the form itself, so there's no form above it and `pending` is always `false`.

**Fix.** Call it from a component rendered inside the form:

```tsx
function SubmitButton() {
  const { pending } = useFormStatus()
  return <button type="submit" disabled={pending}>{pending ? 'subscribing' : 'subscribe'}</button>
}

<form action={subscribe}>
  <SubmitButton />
</form>
```

**Proof.** While the action is pending, the broken button stays enabled and the fixed one is disabled. Both are enabled again once it finishes.

Code: [`src/ch10-hooks/09-form-status`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch10-hooks/09-form-status)

---

## Before you move on

Hooks are slots read in call order. That one fact explains the rules, the error messages and most of the bugs. State is a snapshot compared with `Object.is`. Refs are boxes React never looks into. Effects run in a fixed order after render. `use` is the one hook you can call conditionally. Custom hooks share logic, and what they return should be as stable as what they read.
