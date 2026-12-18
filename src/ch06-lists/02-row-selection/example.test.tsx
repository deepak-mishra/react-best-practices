import { fireEvent, render, screen } from '@testing-library/react'
import { renderCount } from '../../shared/render-count'
import { BrokenTable, FixedTable } from './example'

test.each([
  ['broken', BrokenTable, 3_000],
  ['fixed', FixedTable, 1_003],
])('%s: mount plus two selections renders rows %i times', (_, Table, expected) => {
  render(<Table />)
  fireEvent.click(screen.getByText('row 10'))
  fireEvent.click(screen.getByText('row 20'))
  // fixed: 1,000 on mount, then row 10 (1), then rows 10 and 20 (2)
  expect(renderCount('Row')).toBe(expected)
})
