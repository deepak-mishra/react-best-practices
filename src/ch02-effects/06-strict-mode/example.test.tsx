import { render } from '@testing-library/react'
import { StrictMode } from 'react'
import { BrokenWidget, FixedWidget, type Subscriptions } from './example'

function fakeSubscriptions() {
  const active: string[] = []
  const subscriptions: Subscriptions = {
    add: (id) => active.push(id),
    remove: (id) => active.splice(active.indexOf(id), 1),
  }
  return { active, subscriptions }
}

test('broken: StrictMode exposes the missing cleanup as a duplicate', () => {
  const { active, subscriptions } = fakeSubscriptions()
  render(
    <StrictMode>
      <BrokenWidget id="prices" subscriptions={subscriptions} />
    </StrictMode>,
  )
  expect(active).toEqual(['prices', 'prices'])
})

test('fixed: setup + cleanup + setup leaves exactly one subscription', () => {
  const { active, subscriptions } = fakeSubscriptions()
  render(
    <StrictMode>
      <FixedWidget id="prices" subscriptions={subscriptions} />
    </StrictMode>,
  )
  expect(active).toEqual(['prices'])
})
