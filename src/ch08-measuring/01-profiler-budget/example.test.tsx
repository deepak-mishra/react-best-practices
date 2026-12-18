import { render } from '@testing-library/react'
import { RenderBudget } from './example'

function Slow() {
  const end = performance.now() + 20
  while (performance.now() < end) {
    // burn 20ms
  }
  return <p>done</p>
}

test('reports commits that blow the budget', () => {
  const onSlowCommit = vi.fn()
  render(
    <RenderBudget id="checkout" budgetMs={5} onSlowCommit={onSlowCommit}>
      <Slow />
    </RenderBudget>,
  )
  expect(onSlowCommit).toHaveBeenCalledWith(
    expect.objectContaining({ id: 'checkout', phase: 'mount' }),
  )
})

test('stays quiet under budget', () => {
  const onSlowCommit = vi.fn()
  render(
    <RenderBudget id="header" budgetMs={50} onSlowCommit={onSlowCommit}>
      <p>fast</p>
    </RenderBudget>,
  )
  expect(onSlowCommit).not.toHaveBeenCalled()
})
