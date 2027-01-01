import { useState } from 'react'
import { Menu, ShoppingBag, X } from 'lucide-react'
import saLogoUrl from '../assets/sa-logo.png'

export type Route =
  | '/'
  | '/products'
  | '/buds-pro'
  | '/neckband-x'
  | '/headphones-max'
  | '/wired-earphones'

const NAV_LINKS: { route: Route; label: string }[] = [
  { route: '/', label: 'Home' },
  { route: '/products', label: 'Collection' },
  { route: '/buds-pro', label: 'Buds Pro' },
  { route: '/neckband-x', label: 'NeckBand X' },
  { route: '/headphones-max', label: 'Headphones Max' },
  { route: '/wired-earphones', label: 'Wired' },
]

type Props = {
  route: Route
  onNavigate: (r: Route) => void
  cartCount: number
  onOpenCart: () => void
}

export default function Navbar({ route, onNavigate, cartCount, onOpenCart }: Props) {
  const [open, setOpen] = useState(false)

  const go = (r: Route) => {
    setOpen(false)
    onNavigate(r)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07080c]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => go('/')}
          className="flex items-center gap-3 text-left"
          aria-label="SA AUDIO home"
        >
          <img src={saLogoUrl} alt="SA AUDIO" className="h-9 w-9 object-contain" />
          <span className="text-base font-extrabold tracking-[0.2em] text-white">SA AUDIO</span>
        </button>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((l) => (
            <button
              key={l.route}
              type="button"
              onClick={() => go(l.route)}
              className={`text-sm font-medium transition ${
                route === l.route ? 'text-[var(--accent)]' : 'text-[var(--muted)] hover:text-white'
              }`}
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart, ${cartCount} items`}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-medium text-white transition hover:border-[var(--accent)]"
          >
            <ShoppingBag className="h-4 w-4 text-[var(--accent)]" />
            <span>{cartCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="rounded-full p-2 text-white hover:bg-white/10 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="grid gap-2 border-t border-white/10 bg-[#07080c] px-4 py-4 md:hidden" aria-label="Mobile navigation">
          {NAV_LINKS.map((l) => (
            <button
              key={l.route}
              type="button"
              onClick={() => go(l.route)}
              className={`rounded-xl px-3 py-2 text-left text-sm font-medium ${
                route === l.route ? 'bg-white/10 text-[var(--accent)]' : 'text-[var(--muted)]'
              }`}
            >
              {l.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  )
}
