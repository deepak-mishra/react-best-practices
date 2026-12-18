import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderCount } from '../../shared/render-count'
import { DeferredWithoutMemo, FixedSearch } from './example'

// jsdom can't show typing lag, but it can count how often the list renders.
// Each keystroke is one urgent render plus one deferred render.
test.each([
  ['useDeferredValue without memo', DeferredWithoutMemo, 1 + 3 * 2],
  ['useDeferredValue with memo', FixedSearch, 1 + 3],
])('%s: the list renders %i times for three keystrokes', async (_, Search, expected) => {
  render(<Search />)
  await userEvent.type(screen.getByLabelText('search'), 'abc')
  expect(renderCount('Results')).toBe(expected)
})
