import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { Command as CommandIcon, Download, Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react'
import { colorways, products, type Product } from './data'
import { usePersist, type Line, type Order, type Review } from './lib/store'
import Hero from './components/Hero'
import Story from './components/Story'
import Exploded from './components/Exploded'
import ZeroG from './components/ZeroG'
import SoundLab from './components/SoundLab'
import Shop, { defaultFilters } from './components/Shop'
import Bundle from './components/Bundle'
import { Battery, Faq, Finder, FitGuide, ListeningTimer } from './components/Extras'
import { Cart, Checkout, Compare, Palette, QuickView, Track, findColor, type Command } from './components/Dialogs'

const links = [['shop', 'Shop'], ['bundle', 'Bundle'], ['inside', 'Inside'], ['zerog', 'Zero gravity'], ['lab', 'Sound lab'], ['finder', 'Finder']]
const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
type Panel = 'cart' | 'checkout' | 'track' | 'compare' | 'palette' | null

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  return <motion.span style={{ opacity }}>{children} </motion.span>
}

/** Words light up as you scroll past them. */
function Statement() {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = 'You should not notice the earphone. You should notice the breath before the chorus, the bass under your ribs, and the train going quiet.'.split(' ')
  return (
    <section className="statement pad"><p ref={ref}>{words.map((w, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>)}</p></section>
  )
}

export default function App() {
  const [theme, setTheme] = usePersist<'dark' | 'light'>('theme', 'dark')
  const [colorId, setColorId] = usePersist('color', 'volt')
  const [cart, setCart] = usePersist<Line[]>('cart', [])
  const [wishlist, setWishlist] = usePersist<number[]>('wishlist', [])
  const [orders, setOrders] = usePersist<Order[]>('orders', [])
  const [recent, setRecent] = usePersist<number[]>('recent', [])
  const [reviews, setReviews] = usePersist<Review[]>('reviews', [])
  const [code, setCode] = usePersist('coupon', '')
  const [filters, setFilters] = useState(defaultFilters)
  const [compare, setCompare] = useState<number[]>([])
  const [panel, setPanel] = useState<Panel>(null)
  const [quick, setQuick] = useState<Product | null>(null)
  const [menu, setMenu] = useState(false)
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null)
  const [installPrompt, setInstallPrompt] = useState<(Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }) | null>(null)
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && !navigator.onLine)
  const color = findColor(colorId)
  const count = cart.reduce((s, l) => s + l.qty, 0)
  const { scrollYProgress } = useScroll()

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> })
    }
    const onOnline = () => setOffline(false)
    const onOffline = () => setOffline(true)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])
  useEffect(() => { document.documentElement.style.setProperty('--accent', color.accent) }, [color])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f5f6fa' : '#0a0b10')
  }, [theme])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).matches('input,select,textarea')
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) { e.preventDefault(); setQuick(null); setPanel('palette') }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const c = params.get('color')
    if (c && colorways.some((x) => x.id === c)) setColorId(c)
    const pid = Number(params.get('product'))
    const found = products.find((p) => p.id === pid)
    if (found) {
      setQuick(found)
      setRecent((prev) => [found.id, ...prev.filter((id) => id !== found.id)].slice(0, 6))
    }
  }, [])

  const openProduct = (p: Product) => {
    setQuick(p)
    setRecent((prev) => [p.id, ...prev.filter((id) => id !== p.id)].slice(0, 6))
  }
  const saveReview = (r: Review) => {
    setReviews((prev) => prev.some((x) => x.id === r.id) ? prev.map((x) => (x.id === r.id ? r : x)) : [r, ...prev])
    notify('Review saved in your browser')
  }
  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((x) => x.id !== id))
    notify('Review deleted')
  }

  const notify = (text: string) => setToast({ id: Date.now(), text })
  const add = (p: Product, c: string, engraving?: string) => {
    const clean = engraving?.trim().slice(0, 12) || ''
    const key = clean ? `${p.id}-${c}-${clean}` : `${p.id}-${c}`
    setCart((prev) => prev.some((l) => l.key === key)
      ? prev.map((l) => (l.key === key ? { ...l, qty: Math.min(10, l.qty + 1) } : l))
      : [...prev, { key, productId: p.id, color: c, qty: 1, ...(clean ? { engraving: clean } : {}) }])
    notify(`${p.name}${clean ? ` (“${clean}”)` : ''} added to your bag`)
  }
  const addBundle = (p: Product, c: string, unitPrice: number, note: string, key: string) => {
    setCart((prev) => prev.some((l) => l.key === key)
      ? prev.map((l) => (l.key === key ? { ...l, qty: Math.min(10, l.qty + 1) } : l))
      : [...prev, { key, productId: p.id, color: c, qty: 1, unitPrice, ...(note ? { note } : {}) }])
    notify(`${p.name} bundle added to your bag`)
  }
  const setQty = (key: string, qty: number) => setCart((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l))))
  const toggleWish = (id: number) => {
    const has = wishlist.includes(id)
    setWishlist(has ? wishlist.filter((x) => x !== id) : [...wishlist, id])
    notify(has ? 'Removed from saved' : 'Saved')
  }
  const toggleCompare = (id: number) => {
    if (compare.includes(id)) setCompare(compare.filter((x) => x !== id))
    else if (compare.length === 3) notify('You can compare up to 3 at a time')
    else setCompare([...compare, id])
  }
  const commands: Command[] = [
    ...products.map((p) => ({ label: `View ${p.name}`, run: () => openProduct(p) })),
    { label: 'Open bag', run: () => setPanel('cart') },
    { label: 'Track order', run: () => setPanel('track') },
    { label: 'Show saved products', run: () => { setFilters({ ...defaultFilters, saved: true }); jump('shop') } },
    ...links.map(([id, l]) => ({ label: `Go to ${l}`, run: () => jump(id) })),
    ...colorways.map((c) => ({ label: `Colour: ${c.name}`, run: () => setColorId(c.id) })),
    { label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`, run: () => setTheme(theme === 'dark' ? 'light' : 'dark') },
  ]
  const close = () => setPanel(null)

  return (
    <>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      <header className="nav">
        <a href="#home" className="brand">aurix</a>
        <nav className={menu ? 'open' : ''} aria-label="Main">
          {links.map(([id, l]) => <a key={id} href={'#' + id} onClick={() => setMenu(false)}>{l}</a>)}
          <button onClick={() => { setMenu(false); setPanel('track') }}>Track order</button>
        </nav>
        <div className="row">
          <button className="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title="Toggle theme">
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button className="icon" onClick={() => setPanel('palette')} aria-label="Quick search (Ctrl K)" title="Ctrl + K"><CommandIcon size={19} /></button>
          <button className="bag" onClick={() => setPanel('cart')} aria-label={`Open bag, ${count} items`}>
            <ShoppingBag size={18} /><motion.b key={count} initial={{ scale: 1.8 }} animate={{ scale: 1 }}>{count}</motion.b>
          </button>
          <button className="icon burger" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}>{menu ? <X /> : <Menu />}</button>
        </div>
      </header>

      <main>
        <Hero color={color} onColor={(c) => setColorId(c.id)} onBuy={(eng) => add(products[0], color.id, eng)} />
        <Statement />
        <Story color={color} />
        <Exploded color={color} />
        <Shop color={color} filters={filters} setFilters={setFilters} wishlist={wishlist} compare={compare} recent={recent}
          onWish={toggleWish} onOpen={openProduct} onAdd={add} onCompare={toggleCompare} onShowCompare={() => setPanel('compare')} />
        <Bundle color={color} onAddBundle={addBundle} />
        <ZeroG color={color} onOpen={openProduct} />
        <SoundLab color={color} />
        <Finder color={color} onOpen={openProduct} />
        <FitGuide />
        <Battery />
        <ListeningTimer onBreak={notify} />
        <Faq />
      </main>

      <footer className="footer pad">
        <span className="brand">aurix</span>
        <p>A concept brand. Product specifications are illustrative.{offline ? ' Offline mode active.' : ''}</p>
        <div className="row">
          {installPrompt && (
            <button type="button" className="btn small" onClick={async () => {
              await installPrompt.prompt()
              await installPrompt.userChoice
              setInstallPrompt(null)
            }}>
              <Download size={14} /> Install app
            </button>
          )}
          <a href="#home">Back to top</a>
        </div>
      </footer>

      <AnimatePresence>
        {quick && <QuickView key="q" product={quick} start={color} onAdd={add}
          onShare={() => notify('Share link copied')}
          reviews={reviews} onSaveReview={saveReview} onDeleteReview={deleteReview}
          onClose={() => setQuick(null)} />}
        {panel === 'compare' && <Compare key="co" ids={compare} color={color} onAdd={add} onClose={close} />}
        {panel === 'cart' && <Cart key="ca" lines={cart} code={code} setCode={setCode} setQty={setQty} onClose={close} onCheckout={() => setPanel('checkout')} />}
        {panel === 'checkout' && <Checkout key="ch" lines={cart} code={code} onClose={close}
          onPlaced={(o) => { setOrders((prev) => [o, ...prev].slice(0, 20)); setCart([]); setCode('') }} />}
        {panel === 'track' && <Track key="tr" orders={orders} onClose={close} />}
        {panel === 'palette' && <Palette key="pa" commands={commands} onClose={close} />}
      </AnimatePresence>
      <div className="toasts" role="status">
        <AnimatePresence>{toast && <motion.div key={toast.id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>{toast.text}</motion.div>}</AnimatePresence>
      </div>
    </>
  )
}
