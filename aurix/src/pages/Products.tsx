import { useState } from 'react'
import type { Colorway } from '../data/colorways'
import { products, type Product } from '../data/products'
import ColorSelector from '../components/ColorSelector'
import ProductCard from '../components/ProductCard'
import type { Route } from '../components/Navbar'

type Props = {
  color: Colorway
  onColorChange: (c: Colorway) => void
  onNavigate: (r: Route) => void
  onAddToCart: (p: Product, c: Colorway) => void
}

const CATEGORIES = ['All', ...new Set(products.map((p) => p.category))]

export default function Products({ color, onColorChange, onNavigate, onAddToCart }: Props) {
  const [category, setCategory] = useState('All')
  const visible = category === 'All' ? products : products.filter((p) => p.category === category)

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">SA AUDIO Collection</p>
          <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-5xl">All Four Devices</h1>
          <p className="mt-2 max-w-xl text-sm text-[var(--muted)]">
            Preview every product live in 3D, switch between all six metallic and matte colour editions, or open a device
            for full exploded-view inspection.
          </p>
        </div>
        <ColorSelector value={color} onChange={onColorChange} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={category === cat}
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              category === cat
                ? 'bg-[var(--accent)] text-black'
                : 'border border-white/15 text-[var(--muted)] hover:border-[var(--accent)] hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {visible.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            globalColor={color}
            onOpenProduct={onNavigate}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </section>
  )
}
