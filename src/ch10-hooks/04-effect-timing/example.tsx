import { type ReactNode, useEffect, useInsertionEffect, useLayoutEffect } from 'react'

export type Log = (entry: string) => void

function Traced({ name, log, children }: { name: string; log: Log; children?: ReactNode }) {
  log(`render ${name}`)
  useInsertionEffect(() => {
    log(`insertion ${name}`)
  })
  useLayoutEffect(() => {
    log(`layout ${name}`)
  })
  useEffect(() => {
    log(`effect ${name}`)
  })
  return <>{children}</>
}

export function TracedTree({ log }: { log: Log }) {
  return (
    <Traced name="parent" log={log}>
      <Traced name="child" log={log} />
    </Traced>
  )
}
