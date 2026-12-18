import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoList } from './example'

async function typeNoteOnSecondRowThenDeleteFirst() {
  await userEvent.type(screen.getByLabelText('note for Ship it'), 'urgent')
  await userEvent.click(screen.getByText('delete Write tests'))
}

test('broken: index keys move the note to the wrong todo', async () => {
  render(<TodoList keyBy="index" />)
  await typeNoteOnSecondRowThenDeleteFirst()
  // "Ship it" is now at index 0, which owns the empty input that used to
  // belong to "Write tests". The note slid down to "Go home".
  expect(screen.getByLabelText('note for Ship it')).toHaveValue('')
  expect(screen.getByLabelText('note for Go home')).toHaveValue('urgent')
})

test('fixed: stable ids keep the note with its todo', async () => {
  render(<TodoList keyBy="id" />)
  await typeNoteOnSecondRowThenDeleteFirst()
  expect(screen.getByLabelText('note for Ship it')).toHaveValue('urgent')
  expect(screen.getByLabelText('note for Go home')).toHaveValue('')
})
