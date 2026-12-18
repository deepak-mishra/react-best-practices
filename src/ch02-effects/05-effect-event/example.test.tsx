import { render } from '@testing-library/react'
import { BrokenRoom, type ChatApi, FixedRoom } from './example'

function fakeApi() {
  const log: string[] = []
  const api: ChatApi = {
    connect: (roomId, onConnected) => {
      log.push(`connect ${roomId}`)
      onConnected()
      return () => log.push(`disconnect ${roomId}`)
    },
    notify: (text, theme) => log.push(`${text} (${theme})`),
  }
  return { api, log }
}

test('broken: changing theme reconnects', () => {
  const { api, log } = fakeApi()
  const { rerender } = render(<BrokenRoom roomId="general" theme="light" api={api} />)
  rerender(<BrokenRoom roomId="general" theme="dark" api={api} />)
  expect(log).toEqual([
    'connect general',
    'connected (light)',
    'disconnect general',
    'connect general',
    'connected (dark)',
  ])
})

test('fixed: changing theme keeps the socket, next notify sees the new theme', () => {
  const { api, log } = fakeApi()
  const { rerender } = render(<FixedRoom roomId="general" theme="light" api={api} />)
  rerender(<FixedRoom roomId="general" theme="dark" api={api} />)
  rerender(<FixedRoom roomId="random" theme="dark" api={api} />)
  expect(log).toEqual([
    'connect general',
    'connected (light)',
    'disconnect general',
    'connect random',
    'connected (dark)',
  ])
})
