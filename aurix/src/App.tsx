import { lazy, Suspense, useEffect, useState } from 'react'
import { findColorway, type Colorway } from './data/colorways'
import type { Product } from './data/products'
import { usePersist, type Line, type Order } from './lib/store'
import Navbar, { type Route } from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'

const Home = lazy(() => import('./pages/Home'))
const Products = lazy(() => import('./pages/Products'))
const BudsPro = lazy(() => import('./pages/BudsPro'))
const NeckbandX = lazy(() => import('./pages/NeckbandX'))
const HeadphonesMax = lazy(() => import('./pages/HeadphonesMax'))
const WiredEarphones = lazy(() => import('./pages/WiredEarphones'))

const VALID_ROUTES: Route[] = [
  '/',
  '/products',
  '/buds-pro',
  '/neckband-x',
  '/headphones-max',
  '/wired-earphones',
]

function parseHash(): Route {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  return VALID_ROUTES.includes(raw as Route) ? (raw as Route) : '/'
}

export default function App() {
  const [route, setRoute] = useState<Route>(parseHash)
  const [colorId, setColorId] = usePersist('sa-color', 'obsidian')
  const [cart, setCart] = usePersist<Line[]>('sa-cart', [])
  const [, setOrders] = usePersist<Order[]>('sa-orders', [])
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const color = findColorway(colorId)
  const cartCount = cart.reduce((s, l) => s + l.qty, 0)

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', color.accent)
  }, [color])

  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const navigate = (r: Route) => {
    window.location.hash = r
    setRoute(r)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const addToCart = (p: Product, c: Colorway) => {
    const key = `${p.id}-${c.id}`
    setCart((prev) =>
      prev.some((l) => l.key === key)
        ? prev.map((l) => (l.key === key ? { ...l, qty: Math.min(10, l.qty + 1) } : l))
        : [...prev, { key, productId: p.id, color: c.id, qty: 1 }],
    )
    setToast(`${p.name} (${c.name}) added to bag`)
  }

  const setQty = (key: string, qty: number) => {
    setCart((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l))))
  }

  const shared = {
    color,
    onColorChange: (c: Colorway) => setColorId(c.id),
    onNavigate: navigate,
    onAddToCart: addToCart,
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <Navbar route={route} onNavigate={navigate} cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center text-sm text-[var(--muted)]">
              Loading SA AUDIO…
            </div>
          }
        >
          {route === '/' && <Home {...shared} />}
          {route === '/products' && <Products {...shared} />}
          {route === '/buds-pro' && <BudsPro {...shared} />}
          {route === '/neckband-x' && <NeckbandX {...shared} />}
          {route === '/headphones-max' && <HeadphonesMax {...shared} />}
          {route === '/wired-earphones' && <WiredEarphones {...shared} />}
        </Suspense>
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        open={cartOpen}
        lines={cart}
        onSetQty={setQty}
        onPlaced={(o) => {
          setOrders((prev) => [o, ...prev].slice(0, 20))
          setCart([])
        }}
        onClose={() => setCartOpen(false)}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-full border border-[var(--accent)]/40 bg-[#11131a] px-5 py-3 text-sm font-semibold text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
