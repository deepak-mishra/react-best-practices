import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrokenChat, type Connector, FixedChat, MemoChat } from './example'

function countingConnector() {
  const calls = { connect: 0 }
  const connect: Connector = () => {
    calls.connect += 1
    return () => {}
  }
  return { calls, connect }
}

test('broken: an object dependency reconnects on every keystroke', async () => {
  const { calls, connect } = countingConnector()
  render(<BrokenChat roomId="general" connect={connect} />)
  await userEvent.type(screen.getByLabelText('message'), 'hi there')
  expect(calls.connect).toBe(9)
})

test.each([
  ['primitive deps', FixedChat],
  ['memoized object', MemoChat],
])('fixed with %s: connects once', async (_, Chat) => {
  const { calls, connect } = countingConnector()
  render(<Chat roomId="general" connect={connect} />)
  await userEvent.type(screen.getByLabelText('message'), 'hi there')
  expect(calls.connect).toBe(1)
})
