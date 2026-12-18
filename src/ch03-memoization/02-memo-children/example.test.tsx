import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderCount } from '../../shared/render-count'
import { BrokenPanel, FixedPanel } from './example'

test.each([
  ['broken', BrokenPanel, 3],
  ['fixed', FixedPanel, 1],
])('%s: card renders %i times over two refreshes', async (_, Panel, expected) => {
  render(<Panel />)
  await userEvent.click(screen.getByRole('button'))
  await userEvent.click(screen.getByRole('button'))
  expect(renderCount('Card')).toBe(expected)
})
