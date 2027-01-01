import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Heart, Plus, Search } from 'lucide-react'
import { colorways, inr, products, type Colorway, type Product } from '../data'
import { thumb } from '../lib/thumbs'
import { useOnScreen } from '../lib/hooks'

export type ShopFilters = { category: string; query: string; sort: string; max: number; anc: boolean; saved: boolean }
export const defaultFilters: ShopFilters = { category: 'All', query: '', sort: 'featured', max: 15000, anc: false, saved: false }

type CardProps = {
  p: Product; color: Colorway; ready: boolean; wished: boolean; compared: boolean
  onWish: () => void; onOpen: () => void; onAdd: (c: string) => void; onCompare: () => void
}

function Card({ p, color, ready, wished, compared, onWish, onOpen, onAdd, onCompare }: CardProps) {
  const [localColor, setLocalColor] = useState(color)
  useEffect(() => { setLocalColor(color) }, [color])
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7])), ry = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]))
  return (
    <motion.article className="card" layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5) }}
      onPointerLeave={() => { mx.set(0); my.set(0) }}>
      <button className="icon wish" aria-pressed={wished} aria-label={`${wished ? 'Remove' : 'Save'} ${p.name}`} onClick={onWish}><Heart size={19} fill={wished ? 'currentColor' : 'none'} /></button>
      <button className="shot" onClick={onOpen} aria-label={`View ${p.name} in 3D`}>
        {ready && <img src={thumb(p.kind, localColor)} alt={`${p.name} in ${localColor.name}`} />}
      </button>
      <div className="card-info">
        <div className="row between"><h3>{p.name}</h3><strong>{inr(p.price)}</strong></div>
        <p>{p.tagline} {p.hours ? `${p.hours}H · ` : ''}{p.category}.</p>
        <div className="card-swatches" role="radiogroup" aria-label={`${p.name} colour`}>
          {colorways.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={localColor.id === c.id} aria-label={`${p.name} in ${c.name}`} title={c.name}
              style={{ ['--a' as string]: c.accent, ['--b' as string]: c.body }} onClick={() => setLocalColor(c)} />
          ))}
          <span>{localColor.name}</span>
        </div>
        <div className="row between">
          <label className="check"><input type="checkbox" checked={compared} onChange={onCompare} /> Compare</label>
          <button className="btn small" onClick={() => onAdd(localColor.id)}><Plus size={15} /> Add {localColor.name.split(' ')[0]}</button>
        </div>
      </div>
    </motion.article>
  )
}

type Props = {
  color: Colorway; filters: ShopFilters; setFilters: (f: ShopFilters) => void
  wishlist: number[]; compare: number[]; recent: number[]
  onWish: (id: number) => void; onOpen: (p: Product) => void; onAdd: (p: Product, c: string) => void
  onCompare: (id: number) => void; onShowCompare: () => void
}

export default function Shop({ color = colorways[0], filters, setFilters, wishlist, compare, recent, onWish, onOpen, onAdd, onCompare, onShowCompare }: Props) {
  const [ref, visible] = useOnScreen<HTMLElement>()
  const set = (patch: Partial<ShopFilters>) => setFilters({ ...filters, ...patch })
  const list = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    const out = products.filter((p) =>
      (filters.category === 'All' || p.category === filters.category) && p.price <= filters.max &&
      (!filters.anc || p.anc) && (!filters.saved || wishlist.includes(p.id)) &&
      `${p.name} ${p.category} ${p.tagline} ${p.features.join(' ')}`.toLowerCase().includes(q))
    if (filters.sort === 'low') out.sort((a, b) => a.price - b.price)
    if (filters.sort === 'high') out.sort((a, b) => b.price - a.price)
    if (filters.sort === 'battery') out.sort((a, b) => b.hours - a.hours)
    return out
  }, [filters, wishlist])

  return (
    <section className="shop pad" id="shop" ref={ref}>
      <div className="head"><h2>Choose your pair</h2><p>Six ways to listen, shown in {color.name}. Change the colour at the top of the page.</p></div>
      <div className="toolbar">
        <div className="chips">
          {['All', ...new Set(products.map((p) => p.category))].map((c) => <button key={c} aria-pressed={filters.category === c} onClick={() => set({ category: c })}>{c}</button>)}
        </div>
        <div className="row">
          <label className="search"><Search size={16} /><input value={filters.query} onChange={(e) => set({ query: e.target.value })} placeholder="Search products" aria-label="Search products" /></label>
          <select value={filters.sort} onChange={(e) => set({ sort: e.target.value })} aria-label="Sort">
            <option value="featured">Featured</option><option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option><option value="battery">Longest battery</option>
          </select>
        </div>
        <div className="row">
          <label className="slider">Up to {inr(filters.max)}<input type="range" min={1500} max={15000} step={500} value={filters.max} onChange={(e) => set({ max: +e.target.value })} /></label>
          <label className="check"><input type="checkbox" checked={filters.anc} onChange={(e) => set({ anc: e.target.checked })} /> Noise cancelling</label>
          <label className="check"><input type="checkbox" checked={filters.saved} onChange={(e) => set({ saved: e.target.checked })} /> Saved ({wishlist.length})</label>
        </div>
      </div>
      <motion.div layout className="grid">
        <AnimatePresence mode="popLayout">
          {list.map((p) => <Card key={p.id} p={p} color={color} ready={visible} wished={wishlist.includes(p.id)} compared={compare.includes(p.id)}
            onWish={() => onWish(p.id)} onOpen={() => onOpen(p)} onAdd={(cid) => onAdd(p, cid)} onCompare={() => onCompare(p.id)} />)}
        </AnimatePresence>
      </motion.div>
      {!list.length && <div className="empty"><p>Nothing matches those filters.</p><button className="btn" onClick={() => setFilters(defaultFilters)}>Clear filters</button></div>}
      {recent.length > 0 && (
        <div className="recent-wrap">
          <h3>Recently viewed</h3>
          <div className="recent-list">
            {recent.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => Boolean(p)).map((p) => (
              <button key={p.id} type="button" className="recent-item" onClick={() => onOpen(p)}>
                <img src={thumb(p.kind, color)} alt="" />
                <div><strong>{p.name}</strong><span>{inr(p.price)}</span></div>
              </button>
            ))}
          </div>
        </div>
      )}
      <AnimatePresence>
        {visible && compare.length > 0 && (
          <motion.div className="compare-bar" initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }}>
            <span>{compare.length} of 3 selected</span>
            <button className="btn primary small" disabled={compare.length < 2} onClick={onShowCompare}>{compare.length < 2 ? 'Pick one more' : 'Compare'}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
