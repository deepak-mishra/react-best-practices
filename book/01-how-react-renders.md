# 1. How React renders

Most React performance advice is a workaround for one fact people don't internalize: **a render is a function call, and React calls your component again whenever it, or any parent, sets state.** Props don't need to change. Nothing in the DOM needs to change. The parent rendered, so the child renders.

That sounds expensive. Usually it isn't. Calling a function that returns a few objects is cheap, and React only touches the DOM where the output actually differs. Renders get expensive when one of two things happens: the tree under the state is large, or a single component is slow. This chapter is about keeping the tree under a piece of state small, and about the identity rules that decide whether React keeps or throws away what it already has.

## The three phases

When state changes, React goes through three steps:

- **Trigger.** `setState` schedules a render for that component.
- **Render.** React calls the component, then every component it returns, recursively, unless a child can be skipped (same element object, or `memo` with equal props). The output is a tree of plain objects.
- **Commit.** React compares the new tree with the previous one (reconciliation) and applies the minimal DOM changes. Effects run after this.

"Re-render" means the render phase. A component can re-render a hundred times and commit nothing. That is wasted CPU, not wasted DOM work, which is why you have to measure before deciding it matters (chapter 8).

## Identity: how React decides "same thing"

During reconciliation React matches old and new children by **position, type and key**. Same type at the same position with the same key: keep the instance and its state, update its props. Anything else: unmount the old one, state and all, and mount a new one.

Three of the four examples below are that one rule biting.

---

## 1.1 State too high up

**Symptom.** Typing in a search box is sluggish. The profiler shows the whole page rendering on every keystroke.

```tsx
export function BrokenPage() {
  const [query, setQuery] = useState('')
  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <SlowTree />
    </>
  )
}
```

**Why.** `query` lives in the page, so the page renders on every keystroke, and every element the page returns renders with it. `SlowTree` doesn't read `query` and still pays for it.

**Fix one: move the state down.** Only the input needs `query`. Give it its own component.

```tsx
function SearchBox() {
  const [query, setQuery] = useState('')
  return <input value={query} onChange={(e) => setQuery(e.target.value)} />
}

export function FixedPage() {
  return (
    <>
      <SearchBox />
      <SlowTree />
    </>
  )
}
```

**Fix two: pass the slow part as children.** Sometimes the state has to wrap the slow part, like a panel that can be pinned and restyles itself. Take the slow part as `children` instead of rendering it yourself:

```tsx
function PinnablePanel({ children }: { children: ReactNode }) {
  const [isPinned, setIsPinned] = useState(false)
  return (
    <section className={isPinned ? 'pinned' : undefined}>
      <button type="button" aria-pressed={isPinned} onClick={() => setIsPinned((p) => !p)}>
        pin
      </button>
      {children}
    </section>
  )
}

<PinnablePanel>
  <SlowTree />
</PinnablePanel>
```

The `<SlowTree />` element was created by `PinnablePanel`'s parent, which didn't re-render. When `PinnablePanel` renders, `children` is the exact same object as last time, so React skips it. No `memo` needed.

**Proof.** Typing "hello": the broken page renders `SlowTree` 6 times, moving the state down renders it once. Pinning and unpinning the panel twice: `SlowTree` still renders once.

**When not to.** Don't contort a component tree to save renders nobody can feel. If the profiler says the page renders in 2ms, leave it. This matters when the tree is big or a component is slow.

Code: [`src/ch01-rendering/01-move-state-down`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch01-rendering/01-move-state-down)

---

## 1.2 Index as key

**Symptom.** You delete the first row of a list and the text someone typed into row two jumps to row three.

```tsx
{todos.map((todo, index) => (
  <li key={index}>
    {todo.title}
    <input defaultValue="" />
  </li>
))}
```

**Why.** The key is how React matches old children to new ones. With index keys, after deleting item 0, the item that was at index 1 is now at index 0, and React thinks key `0` is still there with new props. It reuses the old row 0's DOM input, which was empty, and hands the typed text that belonged to key `1` to whatever is now at index 1. The title text updates because it comes from props. The input doesn't, because it's state React kept for that position.

It isn't just inputs. Anything with state goes wrong: an open dropdown, a running animation, a component that fetched data on mount.

**Fix.** Key by something that belongs to the item, usually its id.

```tsx
<li key={todo.id}>
```

**Proof.** Type "urgent" into the second row and delete the first. With index keys, "Ship it" has an empty input and "Go home" has "urgent". With id keys, "urgent" stays with "Ship it".

**When not to.** Index keys are fine for a static list that never reorders, never filters and has no stateful children. The trouble is "never" tends to stop being true. If there's an id, use it.

**Don't do this either:** `key={Math.random()}` or `key={crypto.randomUUID()}` during render. It gives every row a new identity on every render, so React remounts the whole list every time. That's a performance bug and a focus bug in one line.

Code: [`src/ch01-rendering/02-index-keys`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch01-rendering/02-index-keys)

---

## 1.3 A component defined inside a component

**Symptom.** An input loses its value, and focus, whenever the component around it re-renders. Here that's a click on save; in real code it's anything from a timer to a context update.

```tsx
export function BrokenForm() {
  const [saves, setSaves] = useState(0)

  function Field() {
    const [value, setValue] = useState('')
    return <input value={value} onChange={(e) => setValue(e.target.value)} />
  }

  return (
    <>
      <Field />
      <button onClick={() => setSaves((n) => n + 1)}>save</button>
    </>
  )
}
```

**Why.** `Field` is created again every time `BrokenForm` runs. It's a new function, and React compares component types by reference. Same position, different type, so React unmounts the old `Field` and mounts a new one. State reset, DOM node replaced, focus gone.

It usually sneaks in because the inner component wants a variable from the outer scope, and declaring it inside saves passing a prop.

**Fix.** Declare components at module level. Pass what they need as props.

**Proof.** Type "Dee" into the field, click save. Broken: the field is empty again. Fixed: it still says "Dee".

**When not to.** There's no case for this pattern. If you need a render helper that closes over local variables, call it as a function (`{renderField()}`) rather than as a component (`<Field />`). Then it's part of the parent's output and has no identity of its own.

Code: [`src/ch01-rendering/03-component-inside-component`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch01-rendering/03-component-inside-component)

---

## 1.4 Resetting state with a key

**Symptom.** You switch from Alice's profile to Bob's and the edit form still shows Alice's half-typed name.

```tsx
function Editor({ user }: { user: User }) {
  const [draft, setDraft] = useState(user.name)
  return <input value={draft} onChange={(e) => setDraft(e.target.value)} />
}
```

**Why.** `useState(initial)` only uses `initial` on mount. Changing the `user` prop is an update, not a mount, so the draft stays.

The common patch is an effect that copies props into state:

```tsx
useEffect(() => {
  setDraft(user.name)
}, [user.name])
```

It works, sort of. The first render after the switch still shows Alice's draft, the effect runs after paint, and then a second render fixes it. You get a flash of wrong data and an extra render, and you've started syncing state to props, which is chapter 2's main anti-pattern.

**Fix.** This is the identity rule used on purpose. Give the editor a key that changes when it should be a different editor:

```tsx
<Editor key={user.id} user={user} />
```

New key, new instance, fresh state from `useState(user.name)`. No effect, no stale frame.

**Proof.** Type "!" into Alice's draft, then switch to Bob. Without the key the field says "Alice!". With the effect patch it ends on "Bob", but only after one render that paired Bob's props with "Alice!". With the key, "Bob" from the first render.

**When not to.** A key remounts the whole subtree, including anything below the editor that fetched on mount. If the subtree is big and only one field needs resetting, adjust that state during render instead, and store the previous id to compare against. That's rarer than people think. Reach for the key first.

Code: [`src/ch01-rendering/04-reset-with-key`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch01-rendering/04-reset-with-key)

---

## Before you move on

If you remember one thing: a parent render renders its children, whatever happened to their props. Put state next to the components that read it, and let `children` from above ride along for free. Keys and component types decide whether state survives a render, so use them on purpose (a key to reset an editor) and don't trip over them by accident (index keys, components declared inside components).

Next: [Effects](./02-effects.md)
