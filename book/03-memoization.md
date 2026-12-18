# 3. Memoization and the React Compiler

Chapter 1 said a parent render renders its children. Memoization is how you opt out: `memo` lets React skip a component whose props didn't change, and `useMemo` / `useCallback` keep values stable across renders so that "didn't change" can be true.

The catch is in the word *change*. React compares every prop with `Object.is`. For strings and numbers that's what you expect. For objects, arrays, functions and JSX it's reference equality, and in a component body every `{}`, `[]`, `() => {}` and `<div />` is a new reference on every render.

So `memo` is a contract: **this component is pure, and its parent will pass referentially stable props.** Most broken memoization breaks the second half of that contract.

Since October 2025 there's a third option. The React Compiler does this bookkeeping for you at build time. Section 3.3 covers what it changes and what it doesn't.

---

## 3.1 `memo` defeated by inline props

**Symptom.** You wrapped an expensive chart in `memo`. The profiler still shows it rendering on every parent update.

```tsx
const Chart = memo(function Chart({ options, onPointClick }: ChartProps) { ... })

<Chart options={{ color: 'teal' }} onPointClick={(i) => console.info(i)} />
```

**Why.** Both props are new on every render. `memo` compares them, finds them different, and renders. The comparison itself is cheap. The real cost is that you've added `memo` to the code, and a reader will assume this component is skipped when it never is.

**Fix.** Hoist what never changes out of the component. Memoize what depends on render values.

```tsx
const chartOptions = { color: 'teal' } // module level, created once

function Dashboard({ accent }: { accent: string }) {
  const options = useMemo(() => ({ color: accent }), [accent])
  const onPointClick = useCallback((index: number) => console.info(index), [])
  return (
    <>
      <Chart options={options} onPointClick={onPointClick} />
      <Chart options={chartOptions} onPointClick={onPointClick} />
    </>
  )
}
```

**Proof.** Three parent updates. Broken: `Chart` renders 4 times (mount + 3). Fixed: two charts, one render each.

**When not to.** Memoize at the boundary where the skip is worth something, then make *that* component's props stable. Wrapping every callback in `useCallback` "just in case" adds code and dependency arrays to maintain for no gain when the receiver isn't memoized. A `useCallback` passed to a plain `<button>` does nothing.

Code: [`src/ch03-memoization/01-memo-inline-props`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch03-memoization/01-memo-inline-props)

---

## 3.2 `memo` defeated by `children`

**Symptom.** Same as above, but the props look static:

```tsx
const Card = memo(function Card({ children }: { children: ReactNode }) { ... })

<Card>
  <strong>Revenue</strong>
</Card>
```

**Why.** JSX is a function call. `<strong>Revenue</strong>` compiles to roughly `jsx('strong', { children: 'Revenue' })`, which returns a new object every time. `children` is a prop like any other, so `Card` sees a new prop on every render.

**Fix.** If you really need `Card` memoized, create the element once:

```tsx
const revenueTitle = <strong>Revenue</strong>
<Card>{revenueTitle}</Card>
```

In practice, a memoized component that takes `children` is usually a sign the structure is upside down. Look at section 1.1 first: the cheap fix is often to stop the parent from re-rendering, not to make the child skip.

**Proof.** Two refreshes. Broken: `Card` renders 3 times. Fixed: once.

**When not to.** If the children are cheap (they usually are), skip both the `memo` and the workaround.

Code: [`src/ch03-memoization/02-memo-children`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch03-memoization/02-memo-children)

---

## 3.3 The React Compiler

The compiler is a Babel plugin (`babel-plugin-react-compiler`, 1.0 since October 2025). It analyzes each component and hook and inserts fine-grained caching: JSX elements, computed values and callbacks are reused when their inputs haven't changed. In effect it writes the `memo`, `useMemo` and `useCallback` you would have written, at a finer grain than you'd bother with, and it doesn't forget a dependency.

Here's the shape of chapter 1's broken page, state in a parent and a child that doesn't read it, with no manual memoization at all:

```tsx
export function CompiledList({ onRowRender }: Props) {
  'use memo'
  const [filter, setFilter] = useState('')
  return (
    <>
      <input value={filter} onChange={(e) => setFilter(e.target.value)} />
      <ul>
        <Row label="first" onRender={onRowRender} />
      </ul>
    </>
  )
}
```

**Proof.** Three keystrokes. Without the compiler, `Row` renders 4 times. With it, once. The compiler cached the `<Row>` element because `onRowRender` didn't change, and React skipped it like the `children` trick in section 1.1.

That caching has a limit worth knowing: elements created per item inside `.map` are not cached. Section 6.2 measures it.

### Setting it up with Vite 8

`@vitejs/plugin-react` v6 no longer runs Babel itself. Add the compiler through `@rolldown/plugin-babel`:

```ts
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
})
```

This repo passes `{ compilationMode: 'annotation' }` so only functions marked `'use memo'` are compiled. Otherwise sections 3.1 and 3.2 would quietly stop being broken. In a real app, compile everything and use `'use no memo'` to opt a component out while you investigate a problem.

### What it doesn't do

- **It doesn't fix chapter 2.** An effect with an object dependency built inside the effect, or a missing cleanup, is a logic bug. The compiler stabilizes references you create in render; it doesn't change what your effect does.
- **It doesn't make a slow component fast.** If one render of `Row` costs 40ms, it still costs 40ms when it does run. Skipping renders only helps when the skip is possible.
- **It doesn't rescue code that breaks the Rules of React.** Mutating props or state, reading refs during render, conditional hooks: the compiler either skips that function or preserves the bug. Turn on the React hooks ESLint plugin's compiler rules; they flag these.
- **It doesn't cache list items.** Rows created inside `.map` are rebuilt on every parent render. In section 6.2 the compiled table still renders 3,000 rows where the hand-memoized one renders 1,003.
- **It doesn't remove the need to understand this chapter.** When a compiled component still re-renders, the reason is one of the things above, usually a prop that's genuinely new each time, like an object from a parent that isn't compiled, or from a library.

### Should you delete your existing `useMemo` calls?

Not in a rush. They're harmless under the compiler, and some of them are load-bearing for effects (a memoized object used as an effect dependency). Remove them file by file once the compiler is on and tests pass. For new code, don't add them by default.

**When not to use the compiler.** Very few cases now. If you're on React 17 or 18 it needs `react-compiler-runtime` and a `target` option. If a library depends on mutation patterns the compiler can't model, opt that file out.

Code: [`src/ch03-memoization/03-react-compiler`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch03-memoization/03-react-compiler)

---

## Before you move on

`memo` only pays when the props are actually stable, and most of the time the better fix is structural (chapter 1). With the compiler on, stop writing `useMemo` and `useCallback` by reflex and spend that attention on effects and on the few components that are slow on their own.

Next: [State, context and external stores](./04-state-and-context.md)
