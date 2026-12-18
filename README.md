# React Best Practices

A short book about how React actually renders, why your components re-render, and how to fix the performance problems and bugs that follow from it.

Every broken/fixed example comes with a test that measures the difference. When the book says "renders 3,000 times, 1,003 after the fix", that number is an assertion in `pnpm test`, and CI fails if it stops being true.

Written for React 19.3 and the React Compiler 1.0.

**Read it:** start with [Read this first](./book/index.md) here on GitHub, or read the [website version](https://deepak-mishra.github.io/react-best-practices/) with search and chapter navigation.

## Contents

| | Chapter | What it explains |
|---|---|---|
| | [Read this first](./book/index.md) | How the chapters work and how to run the examples |
| 1 | [How React renders](./book/01-how-react-renders.md) | Render vs commit, why a parent render renders children, keys and identity |
| 2 | [Effects](./book/02-effects.md) | What effects are for, dependency arrays, races, stale closures, `useEffectEvent`, StrictMode |
| 3 | [Memoization and the React Compiler](./book/03-memoization.md) | Why `memo` often does nothing, and what the compiler changes |
| 4 | [State, context and external stores](./book/04-state-and-context.md) | Kinds of state, context propagation, `useSyncExternalStore`, server state |
| 5 | [Concurrent rendering, Suspense and Activity](./book/05-concurrent-rendering.md) | `useDeferredValue`, transitions, Suspense boundaries, `<Activity>` |
| 6 | [Big lists](./book/06-big-lists.md) | Windowing, and why selecting one row renders all of them |
| 7 | [Actions and forms](./book/07-actions-and-forms.md) | `useActionState`, `useOptimistic`, uncontrolled forms |
| 8 | [Measuring before you fix](./book/08-measuring.md) | Profiler, React Performance tracks, INP, render budgets |
| 9 | [A review checklist](./book/09-review-checklist.md) | The book as questions to ask in code review |
| 10 | [Hooks in depth](./book/10-hooks-in-depth.md) | How hooks are stored, every hook in React 19.3, and the gotchas each one has |

## Each section has the same shape

**Symptom**, the **broken code**, **why** React behaves that way, the **fix**, the **proof** (a test), and **when not to** apply the fix. The last one matters most. Most of these fixes cost readability, and they're only worth it when a measurement says so.

## Running it

Needs Node 24 and pnpm.

```bash
pnpm install
pnpm test        # every claim in the book, as a test
pnpm dev         # playground: broken and fixed versions side by side
pnpm book:dev    # the book as a local website
```

Examples live in `src/<chapter>/<section>/`. Each folder has one `example.tsx` with both versions and an `example.test.tsx` that measures the difference.

## Found a mistake?

Open an issue or a PR. If a claim is wrong, the best fix is a failing test that shows it.

## License

MIT
