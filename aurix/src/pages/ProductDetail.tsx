import { useRef, useState } from 'react'
import { ArrowLeft, Check, ShoppingBag } from 'lucide-react'
import type { Colorway } from '../data/colorways'
import { inr, products, type Product } from '../data/products'
import ProductViewer, { type CameraPreset } from '../components/ProductViewer'
import ViewerControls from '../components/ViewerControls'
import ExplodedView from '../components/ExplodedView'
import ColorSelector from '../components/ColorSelector'
import ProductCard from '../components/ProductCard'
import type { Route } from '../components/Navbar'

type Props = {
  product: Product
  color: Colorway
  onColorChange: (c: Colorway) => void
  onNavigate: (r: Route) => void
  onAddToCart: (p: Product, c: Colorway) => void
}

const ANGLE_GALLERY: { preset: CameraPreset; title: string; subtitle: string }[] = [
  { preset: 'front', title: 'Front Profile', subtitle: 'Primary symmetry, logo placement & finish' },
  { preset: 'side', title: 'Side Profile', subtitle: 'Ergonomic curvature & metallic accents' },
  { preset: 'top', title: 'Top Elevation', subtitle: 'Headband arch, wells & acoustic ports' },
  { preset: 'closeup', title: 'Macro Detail', subtitle: 'Controls, contacts & micro-mesh' },
]

export default function ProductDetail({ product, color, onColorChange, onNavigate, onAddToCart }: Props) {
  const viewerBoxRef = useRef<HTMLDivElement>(null)
  const [preset, setPreset] = useState<CameraPreset>('reset')
  const [presetTick, setPresetTick] = useState(0)
  const [autoRotate, setAutoRotate] = useState(true)
  const [explode, setExplode] = useState(0)
  const [activePart, setActivePart] = useState<string | null>(product.explodedParts[0]?.id ?? null)
  const [lidOpen, setLidOpen] = useState(true)

  const related = products.filter((p) => p.id !== product.id)

  const triggerPreset = (p: CameraPreset) => {
    setPreset(p)
    setPresetTick((t) => t + 1)
    setAutoRotate(false)
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      viewerBoxRef.current?.requestFullscreen().catch(() => {})
    } else {
      document.exitFullscreen().catch(() => {})
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => onNavigate('/products')}
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)] hover:text-[var(--accent)]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to collection
      </button>

      {/* Main 3D Viewer + Configuration */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div ref={viewerBoxRef} className="grid gap-3 bg-[var(--bg)] lg:col-span-7">
          <ProductViewer
            slug={product.slug}
            colorway={color}
            explode={explode}
            activePart={activePart}
            preset={preset}
            presetTick={presetTick}
            autoRotate={autoRotate}
            lidOpen={lidOpen}
            onToggleLid={() => setLidOpen((o) => !o)}
            className="min-h-[420px] sm:min-h-[520px]"
          />
          <ViewerControls
            preset={preset}
            onPreset={triggerPreset}
            autoRotate={autoRotate}
            onToggleAutoRotate={() => setAutoRotate((r) => !r)}
            exploded={explode > 0.5}
            onToggleExplode={() => setExplode((e) => (e > 0.5 ? 0 : 1))}
            onFullscreen={toggleFullscreen}
            showLidToggle={product.slug === 'buds-pro'}
            lidOpen={lidOpen}
            onToggleLid={() => setLidOpen((o) => !o)}
          />
        </div>

        <div className="grid gap-6 lg:col-span-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">{product.category}</p>
            <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">{product.name}</h1>
            <p className="mt-2 text-2xl font-bold text-[var(--accent)]">{inr(product.price)}</p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{product.description}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[var(--surface)]/80 p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">Select Colour Edition</p>
            <ColorSelector value={color} onChange={onColorChange} />
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product, color)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-bold text-black transition hover:brightness-110"
          >
            <ShoppingBag className="h-4 w-4" /> Add to Cart · {inr(product.price)}
          </button>

          <ExplodedView
            parts={product.explodedParts}
            explode={explode}
            onExplodeChange={setExplode}
            activePart={activePart}
            onSelectPart={setActivePart}
          />
        </div>
      </div>

      {/* Angle Inspection Gallery (drives live 3D camera) */}
      <section className="mt-16">
        <h2 className="text-xl font-bold text-white">Interactive 3D Angles</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">Click any angle to move the 3D camera directly to that view.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ANGLE_GALLERY.map((a) => (
            <button
              key={a.preset}
              type="button"
              onClick={() => {
                triggerPreset(a.preset)
                viewerBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }}
              className="rounded-2xl border border-white/10 bg-[var(--surface)]/70 p-4 text-left transition hover:border-[var(--accent)]"
            >
              <p className="text-sm font-bold text-white">{a.title}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">{a.subtitle}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Feature Descriptions & Technical Specifications */}
      <section className="mt-16 grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-[var(--surface)]/70 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">Design & Engineering</h2>
          <ul className="mt-5 grid gap-4">
            {product.features.map((f) => (
              <li key={f.title} className="flex gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                <div>
                  <p className="text-sm font-bold text-white">{f.title}</p>
                  <p className="text-sm text-[var(--muted)]">{f.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[var(--surface)]/70 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">Technical Specifications</h2>
          <dl className="mt-5 divide-y divide-white/10">
            {product.specs.map((s) => (
              <div key={s.label} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                <dt className="text-[var(--muted)]">{s.label}</dt>
                <dd className="font-semibold text-white">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Related Products */}
      <section className="mt-20">
        <h2 className="mb-6 text-2xl font-bold text-white">Explore Other SA AUDIO Devices</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {related.map((p) => (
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
    </div>
  )
}
