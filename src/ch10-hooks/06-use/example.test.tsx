import { render, screen } from '@testing-library/react'
import { Checkout } from './example'

test('use() reads context after an early return', () => {
  render(<Checkout currency="INR" />)
  expect(screen.getByText('free')).toBeInTheDocument()
  expect(screen.getByText('42 INR')).toBeInTheDocument()
})
