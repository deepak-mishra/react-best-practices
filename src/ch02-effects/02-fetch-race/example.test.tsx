import { act, render, screen } from '@testing-library/react'
import { BrokenProfile, type FetchUser, FixedProfile } from './example'

// A fake server where the test decides who answers first.
function controllableServer() {
  const pending = new Map<string, (name: string) => void>()
  const fetchUser: FetchUser = (id) =>
    new Promise((resolve) => {
      pending.set(id, resolve)
    })
  const answer = async (id: string, name: string) => {
    await act(async () => pending.get(id)?.(name))
  }
  return { fetchUser, answer }
}

test.each([
  ['broken', BrokenProfile, 'Alice'],
  ['fixed', FixedProfile, 'Bob'],
])('%s: second request answers first, first answers late', async (_, Profile, expected) => {
  const server = controllableServer()
  const { rerender } = render(<Profile userId="1" fetchUser={server.fetchUser} />)
  rerender(<Profile userId="2" fetchUser={server.fetchUser} />)

  await server.answer('2', 'Bob')
  await server.answer('1', 'Alice')

  expect(screen.getByRole('paragraph')).toHaveTextContent(expected)
})

test.each([
  ['broken', BrokenProfile, 'Alice'],
  ['fixed', FixedProfile, 'loading'],
])('%s: while user 2 loads, the screen shows %s', async (_, Profile, expected) => {
  const server = controllableServer()
  const { rerender } = render(<Profile userId="1" fetchUser={server.fetchUser} />)
  await server.answer('1', 'Alice')
  rerender(<Profile userId="2" fetchUser={server.fetchUser} />)
  expect(screen.getByRole('paragraph')).toHaveTextContent(expected)
})
