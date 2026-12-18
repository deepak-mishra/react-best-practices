import { Profiler, type ProfilerOnRenderCallback, type ReactNode } from 'react'

export type SlowCommit = {
  id: string
  phase: Parameters<ProfilerOnRenderCallback>[1]
  actualDuration: number
}

type Props = {
  id: string
  budgetMs: number
  onSlowCommit: (commit: SlowCommit) => void
  children: ReactNode
}

// A render budget you can leave in production builds that enable profiling
// (react-dom/profiling). actualDuration is the time spent rendering this
// subtree for this commit; baseDuration is what it would cost with no memo
// at all. A big gap between the two means your memoization is doing work.
export function RenderBudget({ id, budgetMs, onSlowCommit, children }: Props) {
  const onRender: ProfilerOnRenderCallback = (profilerId, phase, actualDuration) => {
    if (actualDuration > budgetMs) onSlowCommit({ id: profilerId, phase, actualDuration })
  }
  return (
    <Profiler id={id} onRender={onRender}>
      {children}
    </Profiler>
  )
}
