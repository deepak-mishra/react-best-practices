// Instrumentation, not app code. Calling this in a render body is a side
// effect, which is exactly why it only lives in examples and tests. Never run
// these examples under StrictMode when counting: dev double-render doubles
// every number.
const counts = new Map<string, number>()

export function trackRender(name: string): void {
  counts.set(name, (counts.get(name) ?? 0) + 1)
}

export function renderCount(name: string): number {
  return counts.get(name) ?? 0
}

export function resetRenderCounts(): void {
  counts.clear()
}
