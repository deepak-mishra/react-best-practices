import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderCount } from '../../shared/render-count'
import { BrokenDashboard, FixedDashboard } from './example'

async function tickThreeTimes() {
  const tick = screen.getByRole('button', { name: /tick/ })
  for (let i = 0; i < 3; i++) await userEvent.click(tick)
}

test('broken: memo with inline props renders on every parent render', async () => {
  render(<BrokenDashboard />)
  await tickThreeTimes()
  expect(renderCount('Chart')).toBe(4)
})

test('fixed: stable props let memo skip (two charts, one render each)', async () => {
  render(<FixedDashboard accent="teal" />)
  await tickThreeTimes()
  expect(renderCount('Chart')).toBe(2)
})
