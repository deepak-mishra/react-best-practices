import { fireEvent, render, screen } from '@testing-library/react'
import { BrokenOrders, FixedOrders } from './example'

test('broken: every row is in the DOM', () => {
  render(<BrokenOrders />)
  expect(screen.getAllByRole('listitem')).toHaveLength(10_000)
})

test('fixed: only visible rows plus overscan are in the DOM', () => {
  const { container } = render(<FixedOrders />)
  expect(screen.getAllByRole('listitem')).toHaveLength(15)

  const viewport = container.querySelector('.orders-viewport') as HTMLElement
  fireEvent.scroll(viewport, { target: { scrollTop: 32 * 5000 } })

  expect(screen.getByText('order #5000')).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(20)
})
