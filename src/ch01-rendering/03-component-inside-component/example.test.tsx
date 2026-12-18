import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrokenForm, FixedForm } from './example'

test('broken: a parent re-render wipes the nested component state', async () => {
  render(<BrokenForm />)
  await userEvent.type(screen.getByLabelText('name'), 'Dee')
  await userEvent.click(screen.getByRole('button'))
  expect(screen.getByLabelText('name')).toHaveValue('')
})

test('fixed: component declared at module level keeps its state', async () => {
  render(<FixedForm />)
  await userEvent.type(screen.getByLabelText('name'), 'Dee')
  await userEvent.click(screen.getByRole('button'))
  expect(screen.getByLabelText('name')).toHaveValue('Dee')
})
