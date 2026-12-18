import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderCount } from '../../shared/render-count'
import { BrokenShop, FixedShop } from './example'

test.each([
  ['broken', BrokenShop, 4],
  ['fixed', FixedShop, 1],
])('%s: logo renders %i times while adding three items', async (_, Shop, expected) => {
  render(<Shop />)
  const add = screen.getByRole('button', { name: /^add/ })
  for (let i = 0; i < 3; i++) await userEvent.click(add)
  expect(screen.getByRole('button', { name: /^add/ })).toHaveTextContent('add (3)')
  expect(renderCount('Logo')).toBe(expected)
})

test('fixed: a consumer of the actions context alone never re-renders', async () => {
  render(<FixedShop />)
  await userEvent.click(screen.getByRole('button', { name: 'quick add' }))
  await userEvent.click(screen.getByRole('button', { name: 'quick add' }))
  expect(screen.getByRole('button', { name: /^add/ })).toHaveTextContent('add (2)')
  expect(renderCount('QuickAddLink')).toBe(1)
})
