import { useState } from 'react'

type Todo = { id: string; title: string }

const initialTodos: Todo[] = [
  { id: 'a', title: 'Write tests' },
  { id: 'b', title: 'Ship it' },
  { id: 'c', title: 'Go home' },
]

type Props = { keyBy: 'index' | 'id' }

// Each row owns an uncontrolled note input. That's the trap: the note is
// state React keeps per position (index key) or per item (id key).
export function TodoList({ keyBy }: Props) {
  const [todos, setTodos] = useState(initialTodos)
  return (
    <ul>
      {todos.map((todo, index) => (
        <li key={keyBy === 'index' ? index : todo.id}>
          <span>{todo.title}</span>
          <input aria-label={`note for ${todo.title}`} defaultValue="" />
          <button
            type="button"
            onClick={() => setTodos((all) => all.filter((t) => t.id !== todo.id))}
          >
            delete {todo.title}
          </button>
        </li>
      ))}
    </ul>
  )
}
