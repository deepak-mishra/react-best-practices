import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrokenMail, FixedMail } from './example'

test.each([
  ['broken', BrokenMail, ''],
  ['fixed', FixedMail, 'Hi team'],
])('%s: draft after a round trip to the inbox is "%s"', async (_, Mail, expected) => {
  render(<Mail />)
  await userEvent.type(screen.getByLabelText('draft'), 'Hi team')
  await userEvent.click(screen.getByRole('button', { name: 'inbox' }))
  await userEvent.click(screen.getByRole('button', { name: 'compose' }))
  expect(screen.getByLabelText('draft')).toHaveValue(expected)
})
