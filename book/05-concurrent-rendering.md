# 5. Concurrent rendering, Suspense and Activity

Until React 18 a render, once started, ran to the end. If it took 200ms, the main thread was blocked for 200ms, and the keystroke that started it couldn't paint until it finished.

Concurrent rendering changes one thing: **React can render in the background, yield to the browser, and throw an unfinished render away.** It doesn't make anything faster. It lets you tell React which updates are urgent (the input should show the letter you typed) and which can wait (the 400 search results that letter changed).

You opt in per update. Nothing becomes concurrent by accident. The tools:

- `useTransition` / `startTransition`: "this state update is not urgent"
- `useDeferredValue`: "render with the old value first, catch up in the background"
- `<Suspense>`: "while this part is waiting for data or code, show a fallback"
- `<Activity>` (19.2+): "hide this part without destroying it"

Since React 19.3, separate transitions render independently ([release notes](https://github.com/facebook/react/releases/tag/v19.3.0)). A slow transition no longer holds up an unrelated one that started later.

---

## 5.1 Typing lag in a filtered list

**Symptom.** A search input over a big list. Each keystroke shows up late, and fast typing feels sticky.

```tsx
const [query, setQuery] = useState('')
return (
  <>
    <input value={query} onChange={(e) => setQuery(e.target.value)} />
    <SlowResults query={query} />
  </>
)
```

**Why.** The input and the list are in the same urgent render. The browser can't paint the new character until `SlowResults` is done.

**Fix.**

```tsx
const [query, setQuery] = useState('')
const deferredQuery = useDeferredValue(query)
const isStale = query !== deferredQuery

return (
  <>
    <input value={query} onChange={(e) => setQuery(e.target.value)} />
    <div className={isStale ? 'stale' : undefined}>
      <SlowResults query={deferredQuery} />
    </div>
  </>
)
```

Each keystroke now causes two renders. The urgent one has the new `query` and the old `deferredQuery`. `SlowResults` gets the same prop as before, so it's skipped, and the input paints immediately. Then React starts a background render with the new `deferredQuery`. If you type again before it finishes, React drops that render and starts over with the newest value. The list catches up when you pause.

**`SlowResults` must be wrapped in `memo`.** This is the part people miss. Without `memo`, the urgent render re-renders `SlowResults` anyway (it's a child of the component that changed) and you've gained nothing.

**When you own the state update,** `startTransition` does the same job from the other side:

```tsx
const [isPending, startTransition] = useTransition()
<button onClick={() => startTransition(() => setTab('products'))}>
  products {isPending && '(loading)'}
</button>
```

The tab button stays responsive and the old tab stays on screen until the new one is ready.

**Proof.** jsdom has no frames, so a test can't show the lag, but it can count list renders. Three keystrokes: with `useDeferredValue` and no `memo`, the list renders 7 times (mount plus two per keystroke). With `memo`, 4 (mount plus one per keystroke, the background one). To see the lag itself, run `pnpm dev`, open the playground, and type into both versions with CPU throttling at 4x in DevTools. The React Performance tracks in the Performance panel (chapter 8) show the urgent renders and the interrupted background renders as separate entries.

**When not to.** A transition can't make a controlled input itself non-blocking. The input's state update has to stay urgent. Defer what's downstream of it. And if the list is slow because it renders 10,000 rows, deferring hides the problem. Chapter 6 fixes it.

Code: [`src/ch05-concurrent/01-deferred-value`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch05-concurrent/01-deferred-value)

---

## 5.2 Suspense boundaries in the wrong place

**Symptom.** The profile header is ready in 50ms, but the page shows a spinner for 3 seconds because the activity feed is slow.

```tsx
<Suspense fallback={<p>loading page</p>}>
  <Profile profile={profilePromise} />
  <Feed feed={feedPromise} />
</Suspense>
```

**Why.** A Suspense boundary shows its fallback while *anything* inside it is suspended. One boundary around the page means the slowest piece decides when every piece appears.

**Fix.** One boundary per piece that's useful on its own:

```tsx
<Suspense fallback={<ProfileSkeleton />}>
  <Profile profile={profilePromise} />
</Suspense>
<Suspense fallback={<FeedSkeleton />}>
  <Feed feed={feedPromise} />
</Suspense>
```

And start both requests *above* the boundaries, so they run in parallel. If `Feed` only starts fetching when it renders, and it only renders after `Profile` resolves, you've built a waterfall: the delays add up instead of overlapping.

"Above" means a route loader, an event handler, a Server Component, or a cache that returns the same promise for the same key. Never call `fetch` directly in the render of the component that passes the promise down: every re-render creates a new promise, `use()` sees a new one, and the boundary suspends and refetches.

**Proof.** With the feed promise never resolving, the broken page shows only "loading page". The fixed page shows the "Dee" heading next to "loading feed".

**When not to.** Too many boundaries are a problem too. Ten skeletons popping in one at a time in random order looks worse than one short wait. Group things that belong together visually, so related pieces appear together.

Code: [`src/ch05-concurrent/02-suspense-boundaries`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch05-concurrent/02-suspense-boundaries)

---

## 5.3 Hidden, not gone: `<Activity>`

Available since React 19.2.

**Symptom.** A user writes half an email, checks the inbox tab, comes back, and the draft is gone.

```tsx
{tab === 'compose' ? <Composer /> : <Inbox />}
```

**Why.** Conditional rendering unmounts. Unmounting destroys state (chapter 1). The usual workarounds are both bad: lift the draft into a global store, so one component's state leaks across the app, or keep both mounted and toggle CSS, so the hidden tab keeps running its effects, timers and subscriptions.

**Fix.**

```tsx
<Activity mode={tab === 'compose' ? 'visible' : 'hidden'}>
  <Composer />
</Activity>
```

When hidden, React hides the children with `display: none`, keeps their state and DOM, and **cleans up their effects**, so a hidden tab stops polling and unsubscribes. When it becomes visible again, the effects run their setup again. React can also pre-render a hidden Activity at low priority, which makes it useful for tabs the user is likely to open next.

**Proof.** Type "Hi team", go to the inbox, come back. Broken: empty. Fixed: "Hi team".

**When not to.** Hidden trees still hold memory and DOM nodes. Five hidden tabs of 10,000-row tables is a memory problem. Media keeps playing because the `<video>` element is still in the document; pause it in an effect cleanup. And since effects re-run on show, this is section 2.6 again: an effect without a correct cleanup will misbehave here.

Code: [`src/ch05-concurrent/03-activity`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch05-concurrent/03-activity)

> **Aside: `<ViewTransition>`.** React 19.3 added `<ViewTransition>` and `addTransitionType`, which animate between states using the browser's View Transitions API. Updates inside `startTransition`, `useDeferredValue` and Suspense reveals can animate. It belongs to this chapter because it only works with those concurrent updates. It's not covered here because it's about motion, not performance.

---

## Before you move on

None of this makes React faster. It lets the urgent part of an update paint first. `useDeferredValue` does nothing without a memoized consumer, Suspense boundaries belong where a piece of UI is useful on its own, and `<Activity>` is the answer whenever you catch yourself lifting state up only so a tab can survive being hidden.

Next: [Big lists](./06-big-lists.md)
