import { useState, type FormEvent } from 'react'
import { Check, Minus, Plus, Trash2, X } from 'lucide-react'
import { findColorway } from '../data/colorways'
import { findProductById, inr } from '../data/products'
import type { Line, Order } from '../lib/store'

type Props = {
  open: boolean
  lines: Line[]
  onSetQty: (key: string, qty: number) => void
  onPlaced: (order: Order) => void
  onClose: () => void
}

export default function CartDrawer({ open, lines, onSetQty, onPlaced, onClose }: Props) {
  const [checkout, setCheckout] = useState(false)
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [placed, setPlaced] = useState<Order | null>(null)

  if (!open) return null

  const subtotal = lines.reduce((s, l) => s + findProductById(l.productId).price * l.qty, 0)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !city.trim() || !lines.length) return
    const order: Order = {
      id: 'SA-' + Date.now().toString(36).toUpperCase().slice(-6),
      placedAt: Date.now(),
      total: subtotal,
      name: name.trim(),
      city: city.trim(),
      payment: 'Demo order (browser only)',
      items: lines,
    }
    setPlaced(order)
    onPlaced(order)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0d0f15] p-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="text-lg font-bold text-white">Your Bag</h2>
          <button type="button" onClick={onClose} aria-label="Close bag" className="rounded-full p-1.5 text-[var(--muted)] hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {placed ? (
            <div className="grid gap-3 rounded-2xl border border-[var(--accent)]/40 bg-white/5 p-6 text-center">
              <Check className="mx-auto h-10 w-10 text-[var(--accent)]" />
              <p className="text-sm text-[var(--muted)]">Demo order saved in your browser</p>
              <p className="text-2xl font-extrabold text-[var(--accent)]">{placed.id}</p>
              <p className="text-xs text-[var(--muted)]">Nothing is charged or shipped.</p>
              <button
                type="button"
                onClick={() => {
                  setPlaced(null)
                  setCheckout(false)
                  onClose()
                }}
                className="mt-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-black"
              >
                Done
              </button>
            </div>
          ) : !lines.length ? (
            <p className="py-12 text-center text-sm text-[var(--muted)]">Your bag is empty. Select a product and colour to add it.</p>
          ) : checkout ? (
            <form onSubmit={submit} className="grid gap-4">
              <p className="rounded-xl border border-dashed border-[var(--accent)]/50 p-3 text-xs text-[var(--muted)]">
                Concept store demo. Enter any name and city — nothing leaves your browser.
              </p>
              <label className="grid gap-1 text-xs text-[var(--muted)]">
                Name
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-sm text-white"
                />
              </label>
              <label className="grid gap-1 text-xs text-[var(--muted)]">
                City
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Your city"
                  className="rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-sm text-white"
                />
              </label>
              <button type="submit" className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-black">
                Place Demo Order · {inr(subtotal)}
              </button>
              <button type="button" onClick={() => setCheckout(false)} className="text-xs text-[var(--muted)] underline">
                Back to bag
              </button>
            </form>
          ) : (
            <ul className="grid gap-3">
              {lines.map((l) => {
                const p = findProductById(l.productId)
                const c = findColorway(l.color)
                return (
                  <li key={l.key} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5">
                    <div>
                      <p className="text-sm font-bold text-white">{p.name}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {c.name} · {inr(p.price)}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSetQty(l.key, l.qty - 1)}
                          aria-label={`Decrease ${p.name}`}
                          className="rounded-full border border-white/15 p-1 text-white"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-semibold text-white">{l.qty}</span>
                        <button
                          type="button"
                          onClick={() => onSetQty(l.key, Math.min(10, l.qty + 1))}
                          aria-label={`Increase ${p.name}`}
                          className="rounded-full border border-white/15 p-1 text-white"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSetQty(l.key, 0)}
                      aria-label={`Remove ${p.name}`}
                      className="rounded-full p-2 text-[var(--muted)] hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {lines.length > 0 && !checkout && !placed && (
          <div className="border-t border-white/10 pt-4">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-[var(--muted)]">Subtotal</span>
              <span className="text-lg font-bold text-[var(--accent)]">{inr(subtotal)}</span>
            </div>
            <button
              type="button"
              onClick={() => setCheckout(true)}
              className="w-full rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-black transition hover:brightness-110"
            >
              Proceed to Demo Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
