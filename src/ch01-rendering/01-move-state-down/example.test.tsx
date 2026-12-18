import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderCount } from '../../shared/render-count'
import { BrokenPage, FixedPage, FixedWithChildren } from './example'

test('broken: typing five characters renders the slow tree six times', async () => {
  render(<BrokenPage />)
  await userEvent.type(screen.getByLabelText('search'), 'hello')
  expect(renderCount('SlowTree')).toBe(6)
})

test('fixed: state moved down, slow tree renders once', async () => {
  render(<FixedPage />)
  await userEvent.type(screen.getByLabelText('search'), 'hello')
  expect(renderCount('SlowTree')).toBe(1)
})

test('fixed: toggling the panel twice skips the children created by the parent', async () => {
  render(<FixedWithChildren />)
  const button = screen.getByRole('button')
  await userEvent.click(button)
  await userEvent.click(button)
  expect(renderCount('SlowTree')).toBe(1)
})
