import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { SearchBar, type SearchHandle, SearchInput } from './example'

test('the parent can focus and clear through the handle', () => {
  render(<SearchBar />)
  fireEvent.click(screen.getByText('focus'))
  expect(screen.getByLabelText('search')).toHaveFocus()
  fireEvent.click(screen.getByText('clear'))
  expect(screen.getByLabelText('search')).toHaveValue('')
})

test('the handle exposes only the verbs, not the DOM node', () => {
  const ref = createRef<SearchHandle>()
  render(<SearchInput ref={ref} label="search" />)
  expect(Object.keys(ref.current ?? {})).toEqual(['focus', 'clear'])
  expect(ref.current).not.toBeInstanceOf(HTMLElement)
})
