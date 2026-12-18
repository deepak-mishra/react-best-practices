import { createContext, type ReactNode, use, useMemo, useState } from 'react'
import { trackRender } from '../../shared/render-count'

// ---------- Broken: one context, a fresh value object every render ----------

type AppState = {
  theme: 'light' | 'dark'
  cartCount: number
  addToCart: () => void
}

const AppContext = createContext<AppState | null>(null)

function useApp(): AppState {
  const value = use(AppContext)
  if (!value) throw new Error('useApp must be used inside <BrokenProvider>')
  return value
}

function BrokenProvider({ children }: { children: ReactNode }) {
  const [cartCount, setCartCount] = useState(0)
  const value = { theme: 'light' as const, cartCount, addToCart: () => setCartCount((n) => n + 1) }
  return <AppContext value={value}>{children}</AppContext>
}

function BrokenThemedLogo() {
  trackRender('Logo')
  const { theme } = useApp()
  return <span>logo ({theme})</span>
}

function BrokenAddButton() {
  const { cartCount, addToCart } = useApp()
  return (
    <button type="button" onClick={addToCart}>
      add ({cartCount})
    </button>
  )
}

export function BrokenShop() {
  return (
    <BrokenProvider>
      <BrokenThemedLogo />
      <BrokenAddButton />
    </BrokenProvider>
  )
}

// ---------- Fixed: split by how often it changes ----------
// Every consumer of a context re-renders when its value changes, whatever
// field it reads. So put things that change together in one context, and
// keep stable things (theme, actions) apart from hot things (cart count).

const ThemeContext = createContext<'light' | 'dark'>('light')
const CartCountContext = createContext(0)
const CartActionsContext = createContext<{ addToCart: () => void } | null>(null)

function FixedProvider({ children }: { children: ReactNode }) {
  const [cartCount, setCartCount] = useState(0)
  const actions = useMemo(() => ({ addToCart: () => setCartCount((n) => n + 1) }), [])
  return (
    <ThemeContext value="light">
      <CartActionsContext value={actions}>
        <CartCountContext value={cartCount}>{children}</CartCountContext>
      </CartActionsContext>
    </ThemeContext>
  )
}

function FixedThemedLogo() {
  trackRender('Logo')
  const theme = use(ThemeContext)
  return <span>logo ({theme})</span>
}

function FixedAddButton() {
  const cartCount = use(CartCountContext)
  const actions = use(CartActionsContext)
  if (!actions) throw new Error('FixedAddButton must be used inside <FixedProvider>')
  return (
    <button type="button" onClick={actions.addToCart}>
      add ({cartCount})
    </button>
  )
}

// Reads only the actions context, so cart count changes never reach it.
function QuickAddLink() {
  trackRender('QuickAddLink')
  const actions = use(CartActionsContext)
  if (!actions) throw new Error('QuickAddLink must be used inside <FixedProvider>')
  return (
    <button type="button" onClick={actions.addToCart}>
      quick add
    </button>
  )
}

export function FixedShop() {
  return (
    <FixedProvider>
      <FixedThemedLogo />
      <FixedAddButton />
      <QuickAddLink />
    </FixedProvider>
  )
}
