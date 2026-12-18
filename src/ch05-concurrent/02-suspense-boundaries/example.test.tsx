import { act, render, screen } from '@testing-library/react'
import { BrokenPage, FixedPage } from './example'

const never = new Promise<string[]>(() => {})

test('broken: a slow feed hides a ready profile', async () => {
  const profile = Promise.resolve('Dee')
  await act(async () => render(<BrokenPage profile={profile} feed={never} />))
  expect(screen.getByText('loading page')).toBeInTheDocument()
  expect(screen.queryByText('Dee')).not.toBeInTheDocument()
})

test('fixed: the profile shows while the feed is still loading', async () => {
  const profile = Promise.resolve('Dee')
  await act(async () => render(<FixedPage profile={profile} feed={never} />))
  expect(screen.getByRole('heading')).toHaveTextContent('Dee')
  expect(screen.getByText('loading feed')).toBeInTheDocument()
})
