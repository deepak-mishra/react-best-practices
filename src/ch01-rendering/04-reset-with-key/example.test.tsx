import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderCount } from '../../shared/render-count'
import { Editor, PatchedEditor, ProfilePage } from './example'

const alice = { id: '1', name: 'Alice' }
const bob = { id: '2', name: 'Bob' }

test('broken: switching user keeps the previous draft', async () => {
  const { rerender } = render(<Editor user={alice} />)
  await userEvent.type(screen.getByLabelText('display name'), '!')
  rerender(<Editor user={bob} />)
  expect(screen.getByLabelText('display name')).toHaveValue('Alice!')
})

test('fixed: keying by user id resets the editor', async () => {
  const { rerender } = render(<ProfilePage user={alice} />)
  await userEvent.type(screen.getByLabelText('display name'), '!')
  rerender(<ProfilePage user={bob} />)
  expect(screen.getByLabelText('display name')).toHaveValue('Bob')
})

test("patched with an effect: renders Bob once with Alice's draft, then corrects it", async () => {
  const { rerender } = render(<PatchedEditor user={alice} />)
  await userEvent.type(screen.getByLabelText('display name'), '!')
  rerender(<PatchedEditor user={bob} />)
  expect(screen.getByLabelText('display name')).toHaveValue('Bob')
  expect(renderCount('PatchedEditor Bob showed Alice!')).toBe(1)
  expect(renderCount('PatchedEditor Bob showed Bob')).toBe(1)
})
