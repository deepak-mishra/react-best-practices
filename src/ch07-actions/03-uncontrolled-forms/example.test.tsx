import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderCount } from '../../shared/render-count'
import { BrokenForm, FixedForm } from './example'

test.each([
  ['broken', BrokenForm, 30 + 5 * 30],
  ['fixed', FixedForm, 30],
])('%s: typing five characters renders fields %i times', async (_, Form, expected) => {
  const onSubmit = vi.fn()
  render(<Form onSubmit={onSubmit} />)
  await userEvent.type(screen.getByLabelText('field3'), 'hello')
  expect(renderCount('Field')).toBe(expected)

  await act(async () => userEvent.click(screen.getByRole('button')))
  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ field3: 'hello' }))
})

test('fixed: React clears uncontrolled fields after a successful form action', async () => {
  render(<FixedForm onSubmit={vi.fn()} />)
  await userEvent.type(screen.getByLabelText('field3'), 'hello')
  await act(async () => userEvent.click(screen.getByRole('button')))
  expect(screen.getByLabelText('field3')).toHaveValue('')
})
