import { act, fireEvent, render, screen } from '@testing-library/react'
import { BrokenNewsletter, FixedNewsletter, type Subscribe } from './example'

function slowSubscribe() {
  let finish: () => void = () => {}
  const subscribe = vi.fn<Subscribe>(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve
      }),
  )
  return { subscribe, finish: () => act(async () => finish()) }
}

test.each([
  ['broken (hook outside the form)', BrokenNewsletter, false],
  ['fixed (hook inside the form)', FixedNewsletter, true],
])('%s: button disabled while submitting = %s', async (_, Newsletter, disabled) => {
  const { subscribe, finish } = slowSubscribe()
  render(<Newsletter subscribe={subscribe} />)
  await act(async () => fireEvent.click(screen.getByRole('button')))
  if (disabled) expect(screen.getByRole('button')).toBeDisabled()
  else expect(screen.getByRole('button')).toBeEnabled()
  await finish()
  expect(screen.getByRole('button')).toBeEnabled()
})
