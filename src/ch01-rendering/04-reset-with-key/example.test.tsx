import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrokenEditor, ProfilePage } from './example'

const alice = { id: '1', name: 'Alice' }
const bob = { id: '2', name: 'Bob' }

test('broken: switching user keeps the previous draft', async () => {
  const { rerender } = render(<BrokenEditor user={alice} />)
  await userEvent.type(screen.getByLabelText('display name'), '!')
  rerender(<BrokenEditor user={bob} />)
  expect(screen.getByLabelText('display name')).toHaveValue('Alice!')
})

test('fixed: keying by user id resets the editor', async () => {
  const { rerender } = render(<ProfilePage user={alice} />)
  await userEvent.type(screen.getByLabelText('display name'), '!')
  rerender(<ProfilePage user={bob} />)
  expect(screen.getByLabelText('display name')).toHaveValue('Bob')
})
