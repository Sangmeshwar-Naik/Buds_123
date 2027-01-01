import { useEffect, useState } from 'react'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import type { Colorway } from '../data/colorways'
import { inr, type Product } from '../data/products'
import ProductViewer from './ProductViewer'
import ColorSelector from './ColorSelector'
import type { Route } from './Navbar'

type Props = {
  product: Product
  globalColor: Colorway
  onOpenProduct: (r: Route) => void
  onAddToCart: (p: Product, c: Colorway) => void
}

export default function ProductCard({ product, globalColor, onOpenProduct, onAddToCart }: Props) {
  const [color, setColor] = useState<Colorway>(globalColor)
  useEffect(() => {
    setColor(globalColor)
  }, [globalColor])

  return (
    <article className="group flex flex-col justify-between rounded-3xl border border-white/10 bg-[var(--surface)]/80 p-5 transition hover:border-[var(--accent)]/60">
      <div>
        <ProductViewer slug={product.slug} colorway={color} compact autoRotate className="mb-4" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent)]">{product.category}</p>
            <h3 className="mt-1 text-xl font-bold text-white">{product.name}</h3>
          </div>
          <span className="text-base font-bold text-[var(--accent)]">{inr(product.price)}</span>
        </div>
        <p className="mt-2 text-sm text-[var(--muted)]">{product.tagline}</p>
      </div>

      <div className="mt-5 grid gap-4">
        <ColorSelector value={color} onChange={setColor} compact />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenProduct(`/${product.slug}` as Route)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[var(--accent)]"
          >
            View Product <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onAddToCart(product, color)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-black transition hover:brightness-110"
          >
            <ShoppingBag className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>
    </article>
  )
}
