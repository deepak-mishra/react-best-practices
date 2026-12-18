# Read this first

This is a short book about React's sharp edges. It was written for people who already ship React and keep running into the same questions in review: why does this re-render, why did that effect fire twice, why didn't `memo` do anything.

Each chapter starts with how React actually behaves, because once the model is right most of the gotchas stop being gotchas. Then it walks through the mistakes that model predicts, one at a time. You won't learn JSX here, and you won't find a list of twenty tips.

## How the chapters work

Every section follows the same shape:

1. **The symptom.** What you see in the app or in the profiler.
2. **The broken code.** Minimal, but the same shape it takes in real codebases.
3. **Why.** The React mechanism behind it. This is the part to remember.
4. **The fix.** Usually smaller than the broken code.
5. **The proof.** A test in this repo that measures the difference: render counts, effect runs, DOM nodes, final state.
6. **When not to.** Every fix has a cost. Knowing when to skip it is most of the job.

The numbers in the text are the assertions in those tests. Change an example and its test tells you whether the book still holds. Where something can't be shown in a test (typing lag, for one), the section says so and points to the playground.

## Version

Everything here targets **React 19.3** with the React Compiler 1.0. Where an API is newer than 19.0 (`useEffectEvent`, `<Activity>`), the section says so.

## Running the examples

```bash
pnpm install
pnpm test        # every claim in the book, as a test
pnpm dev         # side-by-side playground of broken and fixed versions
pnpm book:dev    # this book as a local site
```

Each section links to its folder under `src/`. One `example.tsx` holds both versions so you can read them top to bottom. `example.test.tsx` next to it is the proof.

## Reading order

Chapters 1 and 2 are the foundation. Most performance problems in chapter 3 onwards are a chapter 1 problem in disguise, and most bugs are a chapter 2 problem. After that, read in any order. Chapter 10 is a deep dive into every hook in React 19.3; read it after chapter 2, or come back to it as a reference.

1. [How React renders](./01-how-react-renders.md)
2. [Effects](./02-effects.md)
3. [Memoization and the React Compiler](./03-memoization.md)
4. [State, context and external stores](./04-state-and-context.md)
5. [Concurrent rendering, Suspense and Activity](./05-concurrent-rendering.md)
6. [Big lists](./06-big-lists.md)
7. [Actions and forms](./07-actions-and-forms.md)
8. [Measuring before you fix](./08-measuring.md)
9. [A review checklist](./09-review-checklist.md)
10. [Hooks in depth](./10-hooks-in-depth.md)
