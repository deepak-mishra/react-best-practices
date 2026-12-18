# 8. Measuring before you fix

Every chapter so far ended with "when not to". This chapter is how you find out.

The rule is boring and it holds: **don't optimize a render you haven't measured, on a machine that isn't your user's.** A MacBook Pro hides almost everything. The fixes in this book all have a cost in code, and paying it for a 1ms render is a bad trade. Paying it for a 300ms interaction is the job.

## What "slow" means

Users don't feel render counts. They feel **interaction latency**: the time from a click or keystroke to the next frame on screen. The web metric for it is INP (Interaction to Next Paint), a Core Web Vital. Google's thresholds: 200ms or less is good, over 500ms is poor, measured at the 75th percentile of real visits.

With 4x CPU throttling a 40ms render on your laptop becomes roughly 160ms, which is closer to what a mid-range Android phone sees. Optimize for that number.

## The workflow

### 1. Reproduce under realistic conditions

Open Chrome DevTools, Performance panel, set CPU throttling to 4x or 6x. Use a production build (`pnpm build && pnpm preview`): development React does extra work (StrictMode double renders, warnings, owner stacks) and will mislead you about speed.

### 2. Find the slow interaction

Record a Performance profile while doing the slow thing. Since React 19.2, the Performance panel shows **React Performance tracks**: a *Scheduler* track that shows what priority each update ran at (blocking, transition, Suspense) and a *Components* track showing which components rendered and for how long. You can see in one timeline whether the time is spent in React rendering, in layout, or in your own code. Many "React is slow" problems turn out to be layout thrashing or a JSON.parse.

### 3. Find why it rendered

Open the React DevTools **Profiler** tab and turn on "Record why each component rendered while profiling" in its settings. Record the interaction. The flamegraph shows every component that rendered in each commit, and selecting one tells you why: props changed (which ones), state changed, hooks changed, or parent rendered.

"Parent rendered" is chapter 1. "Props changed: `onClick`" is chapter 3. "Context changed" is chapter 4.

The "Highlight updates when components render" setting is a cheap first look. Click around and watch what flashes. Anything flashing that shouldn't is worth a profile.

### 4. Fix one thing, measure again

Change one thing at a time and confirm with the same recording. Without a before and after, you're guessing.

### 5. Keep it fixed

Performance regressions come back with the next feature. Two cheap guards:

- **Render-count tests** like the ones in this repo, for components where it matters (a virtualized table's row, a hot context consumer). They're deterministic and cheap.
- **A render budget in production.** The `<Profiler>` component reports how long a subtree took to render:

```tsx
export function RenderBudget({ id, budgetMs, onSlowCommit, children }: Props) {
  const onRender: ProfilerOnRenderCallback = (profilerId, phase, actualDuration) => {
    if (actualDuration > budgetMs) onSlowCommit({ id: profilerId, phase, actualDuration })
  }
  return <Profiler id={id} onRender={onRender}>{children}</Profiler>
}
```

`actualDuration` is the time spent rendering the subtree in that commit. `baseDuration` is an estimate of rendering the whole subtree with no memoization. A big gap between them means memoization is pulling its weight.

`<Profiler>` is disabled in normal production builds. To measure in production, make a second build that aliases `react-dom/client` to `react-dom/profiling`, serve it to a sampled subset of users (a canary or a percentage rollout), and send slow commits to your logging, together with real-user INP from the `web-vitals` library. The alias is a build-time switch, so sampling has to happen at the deploy or routing level. That's what tells you whether the checkout page is slow for real customers, not just on your laptop.

**Proof.** A 20ms component inside a 5ms budget reports a slow `mount` commit. A cheap one inside a 50ms budget reports nothing.

Code: [`src/ch08-measuring/01-profiler-budget`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch08-measuring/01-profiler-budget)

## Common findings and where to look

| Profiler says | Likely cause | Chapter |
|---|---|---|
| Parent rendered, the child is expensive | State too high up | 1.1 |
| Props changed, a function or object | Inline props into `memo` | 3.1 |
| Context changed | One context, many consumers | 4.1 |
| Every row in a list rendered | Selection or hover state on the list | 6.2 |
| One commit, thousands of components | No windowing | 6.1 |
| Fast render, slow interaction | Layout, not React. Check the Performance panel | 8 |
| Two commits per change | Derived state in an effect | 2.3 |

Next: [A review checklist](./09-review-checklist.md)
