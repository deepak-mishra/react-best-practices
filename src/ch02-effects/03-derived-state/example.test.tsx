import { render, screen } from '@testing-library/react'
import { renderCount } from '../../shared/render-count'
import { BrokenTodoCount, FixedTodoCount } from './example'

const items = [
  { name: 'a', done: false },
  { name: 'b', done: true },
]

test('broken: renders twice and paints a wrong value first', () => {
  render(<BrokenTodoCount items={items} />)
  expect(renderCount('BrokenTodoCount')).toBe(2)
  expect(renderCount('BrokenTodoCount showed 0')).toBe(1)
  expect(screen.getByText('1 left')).toBeInTheDocument()
})

test('fixed: one render, correct from the first paint', () => {
  render(<FixedTodoCount items={items} />)
  expect(renderCount('FixedTodoCount')).toBe(1)
  expect(screen.getByText('1 left')).toBeInTheDocument()
})
