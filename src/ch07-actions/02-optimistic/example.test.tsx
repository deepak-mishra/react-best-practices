import { act, fireEvent, render, screen } from '@testing-library/react'
import { BrokenLike, FixedLike, type SendLike } from './example'

function server(outcome: 'ok' | 'fail') {
  let settle: () => void = () => {}
  const sendLike: SendLike = () =>
    new Promise((resolve, reject) => {
      settle = () => (outcome === 'ok' ? resolve() : reject(new Error('rate limited')))
    })
  return { sendLike, settle: () => act(async () => settle()) }
}

test.each([
  ['broken', BrokenLike, '11 likes'],
  ['fixed', FixedLike, '10 likes'],
])('%s: failed like ends at %s', async (_, Like, expected) => {
  const { sendLike, settle } = server('fail')
  render(<Like initialLikes={10} sendLike={sendLike} />)
  await act(async () => fireEvent.click(screen.getByRole('button')))
  expect(screen.getByRole('button')).toHaveTextContent('11 likes')
  await settle()
  expect(screen.getByRole('button')).toHaveTextContent(expected)
})

test('fixed: a failed like tells the user', async () => {
  const { sendLike, settle } = server('fail')
  render(<FixedLike initialLikes={10} sendLike={sendLike} />)
  await act(async () => fireEvent.click(screen.getByRole('button')))
  await settle()
  expect(screen.getByRole('alert')).toHaveTextContent('Could not save your like')
})

test('fixed: a successful like sticks', async () => {
  const { sendLike, settle } = server('ok')
  render(<FixedLike initialLikes={10} sendLike={sendLike} />)
  await act(async () => fireEvent.click(screen.getByRole('button')))
  await settle()
  expect(screen.getByRole('button')).toHaveTextContent('11 likes')
})
