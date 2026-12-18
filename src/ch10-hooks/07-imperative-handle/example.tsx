import { type Ref, useImperativeHandle, useRef } from 'react'

export type SearchHandle = { focus: () => void; clear: () => void }

// React 19: ref is a plain prop on function components, no forwardRef.
// useImperativeHandle decides what the parent gets. Expose verbs, not the
// DOM node: a parent holding the raw <input> can restyle it, move it, or
// read its value, and now you can't change the markup without breaking it.
export function SearchInput({ ref, label }: { ref?: Ref<SearchHandle>; label: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  useImperativeHandle(
    ref,
    () => ({
      focus: () => inputRef.current?.focus(),
      clear: () => {
        if (inputRef.current) inputRef.current.value = ''
      },
    }),
    [],
  )
  return <input ref={inputRef} aria-label={label} defaultValue="draft" />
}

export function SearchBar() {
  const search = useRef<SearchHandle>(null)
  return (
    <>
      <SearchInput ref={search} label="search" />
      <button type="button" onClick={() => search.current?.focus()}>
        focus
      </button>
      <button type="button" onClick={() => search.current?.clear()}>
        clear
      </button>
    </>
  )
}
