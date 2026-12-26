import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Check, Minus, Pencil, Plus, Share2, Trash2 } from 'lucide-react'
import { colorways, inr, products, type Colorway, type Product } from '../data'
import { thumb } from '../lib/thumbs'
import type { Line, Order, Review } from '../lib/store'
import Modal from './Modal'
import Viewer from './Viewer'
import Swatches from './Swatches'

export const findProduct = (id: number) => products.find((p) => p.id === id)!
export const findColor = (id: string) => colorways.find((c) => c.id === id) ?? colorways[0]
export const subtotalOf = (lines: Line[]) => lines.reduce((s, l) => s + (l.unitPrice ?? findProduct(l.productId).price) * l.qty, 0)

type QuickProps = {
  product: Product
  start: Colorway
  onAdd: (p: Product, c: string, engraving?: string) => void
  onShare: (url: string) => void
  reviews: Review[]
  onSaveReview: (r: Review) => void
  onDeleteReview: (id: string) => void
  onClose: () => void
}

export function QuickView({ product, start, onAdd, onShare, reviews, onSaveReview, onDeleteReview, onClose }: QuickProps) {
  const [color, setColor] = useState(start)
  const [engraving, setEngraving] = useState('')
  const [author, setAuthor] = useState('')
  const [body, setBody] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const hasCase = product.kind === 'stem' || product.kind === 'pod' || product.kind === 'gaming'
  const productReviews = reviews.filter((r) => r.productId === product.id)

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}?product=${product.id}&color=${color.id}`
    try { await navigator.clipboard.writeText(url) } catch { /* fallback below */ }
    window.history.replaceState(null, '', `?product=${product.id}&color=${color.id}`)
    onShare(url)
  }

  const submitReview = (e: FormEvent) => {
    e.preventDefault()
    const cleanText = body.trim()
    if (!cleanText) return
    onSaveReview({
      id: editingId ?? `rev-${Date.now()}`,
      productId: product.id,
      author: author.trim() || 'You',
      text: cleanText,
      updatedAt: Date.now(),
    })
    setAuthor('')
    setBody('')
    setEditingId(null)
  }

  return (
    <Modal title={product.name} onClose={onClose} wide>
      <div className="quick">
        <Viewer kind={product.kind} color={color} engraving={hasCase ? engraving : ''} label={`${product.name} in ${color.name}`} />
        <div>
          <p>{product.description}</p>
          <div className="row between">
            <Swatches value={color} onChange={setColor} />
            <button type="button" className="btn small" onClick={share}><Share2 size={14} /> Share link</button>
          </div>
          {hasCase && (
            <label className="stack engrave-quick">Case engraving (up to 12 characters)
              <input value={engraving} maxLength={12} onChange={(e) => setEngraving(e.target.value.slice(0, 12))} placeholder="Optional text" />
            </label>
          )}
          <ul className="ticks">{product.features.map((f) => <li key={f}><Check size={16} />{f}</li>)}</ul>
          <button className="btn primary full" onClick={() => onAdd(product, color.id, hasCase ? engraving : undefined)}>Add to bag, {inr(product.price)}</button>
        </div>
      </div>
      <div className="reviews-box">
        <h3>Your review</h3>
        <p className="muted">Saved only in your browser. AURIX is a demo and does not publish or invent reviews.</p>
        <form className="review-form" onSubmit={submitReview}>
          <input value={author} maxLength={40} onChange={(e) => setAuthor(e.target.value)} placeholder="Your name (optional)" aria-label="Your name" />
          <textarea value={body} maxLength={300} rows={2} onChange={(e) => setBody(e.target.value)} placeholder="Write your own note or review…" aria-label="Your review" required />
          <div className="row">
            <button type="submit" className="btn small primary">{editingId ? 'Save changes' : 'Post review'}</button>
            {editingId && <button type="button" className="btn small" onClick={() => { setEditingId(null); setAuthor(''); setBody('') }}>Cancel</button>}
          </div>
        </form>
        {productReviews.length > 0 && (
          <ul className="review-list">
            {productReviews.map((r) => (
              <li key={r.id}>
                <div>
                  <strong>{r.author}</strong> <span className="muted">· Saved in your browser</span>
                  <p>{r.text}</p>
                </div>
                <div className="row">
                  <button type="button" className="icon" aria-label="Edit review" onClick={() => { setEditingId(r.id); setAuthor(r.author === 'You' ? '' : r.author); setBody(r.text) }}><Pencil size={15} /></button>
                  <button type="button" className="icon" aria-label="Delete review" onClick={() => onDeleteReview(r.id)}><Trash2 size={15} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}

export function Compare({ ids, color, onClose, onAdd }: { ids: number[]; color: Colorway; onClose: () => void; onAdd: (p: Product, c: string) => void }) {
  const items = ids.map(findProduct)
  const rows: [string, (p: Product) => ReactNode][] = [
    ['Price', (p) => inr(p.price)], ['Battery', (p) => (p.hours ? `${p.hours} hours` : 'Not needed')],
    ['Noise cancelling', (p) => (p.anc ? 'Yes' : 'No')], ['Latency', (p) => `${p.latency} ms`],
    ['Driver', (p) => p.driver], ['Weight', (p) => p.weight], ['Water rating', (p) => p.water],
  ]
  return (
    <Modal title="Compare" onClose={onClose} wide>
      <div className="table-wrap"><table>
        <thead><tr><th />{items.map((p) => <th key={p.id}><img src={thumb(p.kind, color)} alt="" />{p.name}</th>)}</tr></thead>
        <tbody>
          {rows.map(([label, get]) => <tr key={label}><th scope="row">{label}</th>{items.map((p) => <td key={p.id}>{get(p)}</td>)}</tr>)}
          <tr><th />{items.map((p) => <td key={p.id}><button className="btn small" onClick={() => onAdd(p, color.id)}>Add</button></td>)}</tr>
        </tbody>
      </table></div>
    </Modal>
  )
}

const coupons: Record<string, { label: string; off: (s: number) => number; min: number }> = {
  AURIX10: { label: '10% off', off: (s) => Math.round(s * 0.1), min: 0 },
  FLY500: { label: '₹500 off over ₹5,000', off: () => 500, min: 5000 },
}
export function priceOf(lines: Line[], code: string) {
  const subtotal = subtotalOf(lines)
  const c = coupons[code]
  const discount = c && subtotal >= c.min ? c.off(subtotal) : 0
  const shipping = !lines.length || subtotal - discount >= 2999 ? 0 : 99
  return { subtotal, discount, shipping, total: subtotal - discount + shipping }
}

type CartProps = {
  lines: Line[]; code: string; setCode: (c: string) => void
  setQty: (key: string, qty: number) => void; onClose: () => void; onCheckout: () => void
}
export function Cart({ lines, code, setCode, setQty, onClose, onCheckout }: CartProps) {
  const [input, setInput] = useState(code)
  const [msg, setMsg] = useState('')
  const { subtotal, discount, shipping, total } = priceOf(lines, code)
  const apply = (e: FormEvent) => {
    e.preventDefault()
    const k = input.trim().toUpperCase(), c = coupons[k]
    if (!c) { setMsg('That code does not exist. Try AURIX10.'); return }
    if (subtotal < c.min) { setMsg(`Add ${inr(c.min - subtotal)} more to use ${k}.`); return }
    setCode(k); setMsg('')
  }
  return (
    <Modal title="Your bag" onClose={onClose} side>
      {!lines.length ? <div className="empty"><p>Your bag is empty.</p><button className="btn" onClick={onClose}>Browse products</button></div> : (
        <>
          <div className="meter"><i style={{ width: `${Math.min(100, ((subtotal - discount) / 2999) * 100)}%` }} /></div>
          <p className="muted">{shipping ? `Add ${inr(2999 - subtotal + discount)} for free shipping.` : 'You have free shipping.'}</p>
          {lines.map((l) => {
            const p = findProduct(l.productId), c = findColor(l.color)
            const unit = l.unitPrice ?? p.price
            return (
              <div className="line" key={l.key}>
                <img src={thumb(p.kind, c)} alt="" />
                <div><b>{p.name}</b><span>{c.name}, {inr(unit)}{l.engraving ? ` · Engraved “${l.engraving}”` : ''}</span>
                  {l.note && <span>{l.note}</span>}
                  <div className="qty">
                    <button onClick={() => setQty(l.key, l.qty - 1)} aria-label={`One fewer ${p.name}`}><Minus size={14} /></button>{l.qty}
                    <button onClick={() => setQty(l.key, l.qty + 1)} disabled={l.qty >= 10} aria-label={`One more ${p.name}`}><Plus size={14} /></button>
                  </div>
                </div>
                <button className="icon" onClick={() => setQty(l.key, 0)} aria-label={`Remove ${p.name}`}><Trash2 size={17} /></button>
              </div>
            )
          })}
          <form className="coupon" onSubmit={apply}><input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Coupon code" aria-label="Coupon code" /><button className="btn small">Apply</button></form>
          <p className="muted" role="status">{msg || (discount ? `${code} applied: ${coupons[code].label}.` : 'Codes to try: AURIX10, FLY500.')}</p>
          <dl className="totals">
            <dt>Subtotal</dt><dd>{inr(subtotal)}</dd>
            {discount > 0 && <><dt>Discount</dt><dd>−{inr(discount)}</dd></>}
            <dt>Shipping</dt><dd>{shipping ? inr(shipping) : 'Free'}</dd>
            <dt className="big">Total</dt><dd className="big">{inr(total)}</dd>
          </dl>
          <button className="btn primary full" onClick={onCheckout}>Check out</button>
        </>
      )}
    </Modal>
  )
}

const fields = [
  ['name', 'Full name', 'text', '.{2,}', 'Enter your name', 'name'],
  ['email', 'Email', 'email', '[^\\s@]+@[^\\s@]+\\.[^\\s@]+', 'Enter a valid email', 'email'],
  ['phone', 'Mobile number', 'tel', '[6-9][0-9]{9}', '10 digits, starting 6 to 9', 'tel-national'],
  ['address', 'Address', 'text', '.{8,}', 'Enter your street address', 'street-address'],
  ['city', 'City', 'text', '.{2,}', 'Enter your city', 'address-level2'],
  ['pin', 'PIN code', 'text', '[1-9][0-9]{5}', '6-digit PIN code', 'postal-code'],
] as const

export function Checkout({ lines, code, onPlaced, onClose }: { lines: Line[]; code: string; onPlaced: (o: Order) => void; onClose: () => void }) {
  const [form, setForm] = useState<Record<string, string>>({ payment: 'Cash on delivery' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [order, setOrder] = useState<Order | null>(null)
  const { total } = priceOf(lines, code)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const bad: Record<string, string> = {}
    fields.forEach(([k, , , pattern, msg]) => { if (!new RegExp(`^${pattern}$`).test((form[k] ?? '').trim())) bad[k] = msg })
    setErrors(bad)
    if (Object.keys(bad).length || !lines.length) return
    const o: Order = { id: 'AX-' + Date.now().toString(36).toUpperCase().slice(-6), placedAt: Date.now(), total, name: form.name, city: form.city, payment: form.payment, items: lines }
    setOrder(o)
    onPlaced(o)
  }
  return (
    <Modal title={order ? 'Order placed' : 'Checkout'} onClose={onClose}>
      {order ? (
        <div className="done">
          <Check size={48} />
          <p>Thank you, {order.name}. Your demo order number is</p>
          <strong>{order.id}</strong>
          <p className="muted">Use “Track order” in the menu to follow it. Nothing will be charged or shipped.</p>
          <button className="btn primary" onClick={onClose}>Done</button>
        </div>
      ) : (
        <form className="checkout" onSubmit={submit} noValidate>
          <p className="notice">Demo store. Use made-up details; they never leave your browser.</p>
          {fields.map(([k, label, type, , , auto]) => (
            <label key={k} className={k === 'address' ? 'wide' : ''}>{label}
              <input type={type} autoComplete={auto} value={form[k] ?? ''} aria-invalid={!!errors[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
              {errors[k] && <em role="alert">{errors[k]}</em>}
            </label>
          ))}
          <label className="wide">Payment
            <select value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })}><option>Cash on delivery</option><option>UPI on delivery</option></select>
          </label>
          <button className="btn primary full wide">Place demo order, {inr(total)}</button>
        </form>
      )}
    </Modal>
  )
}

const stages = ['Order placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered']

export function Track({ orders, onClose }: { orders: Order[]; onClose: () => void }) {
  const [id, setId] = useState(orders[0]?.id ?? '')
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t) }, [])
  const order = orders.find((o) => o.id === id.trim().toUpperCase())
  const at = order ? Math.min(stages.length - 1, Math.floor((Date.now() - order.placedAt) / 20000)) : 0
  return (
    <Modal title="Track order" onClose={onClose}>
      {!orders.length ? <p>You have no orders yet. Place one from your bag and it will show up here.</p> : (
        <>
          <label className="stack">Order number<input value={id} onChange={(e) => setId(e.target.value)} list="order-ids" /></label>
          <datalist id="order-ids">{orders.map((o) => <option key={o.id} value={o.id} />)}</datalist>
          {order ? (
            <>
              <p>{inr(order.total)} to {order.city}, {order.payment.toLowerCase()}.</p>
              {order.items.some((i) => i.engraving) && (
                <p className="muted">Engraving: {order.items.filter((i) => i.engraving).map((i) => `${findProduct(i.productId).name} (“${i.engraving}”)`).join(', ')}</p>
              )}
              <ol className="timeline">{stages.map((s, i) => <li key={s} className={i <= at ? 'done' : ''}>{s}</li>)}</ol>
              <p className="muted">Demo timing: one step every 20 seconds.</p>
            </>
          ) : <p role="alert">No order with that number on this device.</p>}
        </>
      )}
    </Modal>
  )
}

export type Command = { label: string; run: () => void }
export function Palette({ commands, onClose }: { commands: Command[]; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const list = commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()))
  const go = (c?: Command) => { if (!c) return; onClose(); setTimeout(c.run, 250) }
  return (
    <Modal title="Quick search" onClose={onClose}>
      <input className="palette-input" autoFocus placeholder="Type a product or action" value={q}
        onChange={(e) => { setQ(e.target.value); setSel(0) }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(list.length - 1, s + 1)) }
          if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)) }
          if (e.key === 'Enter') go(list[sel])
        }} />
      <ul className="palette">{list.map((c, i) => <li key={c.label}><button className={i === sel ? 'sel' : ''} onClick={() => go(c)}>{c.label}</button></li>)}</ul>
      {!list.length && <p>No match. Try “buds” or “bag”.</p>}
    </Modal>
  )
}
