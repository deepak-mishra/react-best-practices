import { render } from '@testing-library/react'
import { TracedTree } from './example'

test('mount order: render top-down, every effect kind bottom-up, in three passes', () => {
  const entries: string[] = []
  render(<TracedTree log={(entry) => entries.push(entry)} />)
  expect(entries).toEqual([
    'render parent',
    'render child',
    'insertion child',
    'insertion parent',
    'layout child',
    'layout parent',
    'effect child',
    'effect parent',
  ])
})
