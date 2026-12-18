# 9. A review checklist

This is the book condensed into questions for code review. Ask them, don't enforce them: "no, because..." is a fine answer to any of them.

## State

- [ ] Does this state live in the lowest component that needs it? ([1.1](./01-how-react-renders.md))
- [ ] Can this state be computed from other state or props instead of stored? ([2.3](./02-effects.md))
- [ ] Is server data going into `useState` or a global store? Should it be in a server cache? ([4.3](./04-state-and-context.md))
- [ ] Should this be in the URL (filters, tabs, pagination) so it survives reload and can be shared?

## Identity

- [ ] Are list keys stable ids, not indexes or random values? ([1.2](./01-how-react-renders.md))
- [ ] Is any component declared inside another component? ([1.3](./01-how-react-renders.md))
- [ ] Is an effect copying props into state to "reset" it? Would a `key` do? ([1.4](./01-how-react-renders.md))

## Effects

- [ ] Is this effect syncing with something outside React? If not, why is it an effect?
- [ ] Are objects or functions in the dependency array? ([2.1](./02-effects.md))
- [ ] Does every setup have a cleanup that undoes it? Would it survive StrictMode's double run? ([2.6](./02-effects.md))
- [ ] Does an async effect ignore or abort stale results? ([2.2](./02-effects.md))
- [ ] Is a dependency there only because a callback reads it? Is that an effect event? ([2.5](./02-effects.md))
- [ ] Is the linter silenced on a dependency array? That's a bug until proven otherwise.
- [ ] Is user-triggered logic (submit, analytics for a click) in the handler, not in an effect?

## Memoization

- [ ] Is the React Compiler on? If so, new manual `useMemo` / `useCallback` need a reason.
- [ ] Does every `memo` component actually receive stable props? ([3.1](./03-memoization.md), [3.2](./03-memoization.md))
- [ ] Is there a profile showing this memoization helps?

## Context and stores

- [ ] Is the context value stable between renders?
- [ ] Do things that change at different rates share one context? ([4.1](./04-state-and-context.md))
- [ ] Do store selectors return primitives or stable references? ([4.2](./04-state-and-context.md))
- [ ] Does anything subscribe to an external source with `useEffect` + `useState` instead of `useSyncExternalStore`?

## Loading and concurrency

- [ ] Do Suspense boundaries match units of UI that are useful on their own? ([5.2](./05-concurrent-rendering.md))
- [ ] Are requests started above the boundaries, not in a waterfall?
- [ ] Is an expensive update downstream of an input deferred, with a memoized consumer? ([5.1](./05-concurrent-rendering.md))
- [ ] Is a tab or panel unmounted where `<Activity>` would keep its state? ([5.3](./05-concurrent-rendering.md))

## Lists

- [ ] Can this list grow past a few hundred rows? Is it windowed? ([6.1](./06-big-lists.md))
- [ ] Does selecting or hovering one row render every row? ([6.2](./06-big-lists.md))

## Async UI

- [ ] Can two submissions race? Who wins? ([7.1](./07-actions-and-forms.md))
- [ ] Does optimistic UI roll back on failure? ([7.2](./07-actions-and-forms.md))
- [ ] Does a large form re-render every field per keystroke? ([7.3](./07-actions-and-forms.md))

## Before approving a "performance" PR

- [ ] Is there a before and after measurement, on a throttled CPU, on a production build? ([8](./08-measuring.md))
- [ ] Is there a test that will fail if it regresses?
