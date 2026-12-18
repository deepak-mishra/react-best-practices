import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CompiledList, UncompiledList } from './example'

test.each([
  ['without the compiler', UncompiledList, 4],
  ['with the compiler', CompiledList, 1],
])('%s: row renders %i times for three keystrokes', async (_, List, expected) => {
  const onRowRender = vi.fn()
  render(<List onRowRender={onRowRender} />)
  await userEvent.type(screen.getByLabelText('filter'), 'abc')
  expect(onRowRender).toHaveBeenCalledTimes(expected)
})
