import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Cpu, Headphones, ShieldCheck, Sparkles, Trash2 } from 'lucide-react'
import saLogoUrl from '../assets/sa-logo.png'
import type { Colorway } from '../data/colorways'
import { products, type Product } from '../data/products'
import { usePersist } from '../lib/store'
import ProductViewer from '../components/ProductViewer'
import ColorSelector from '../components/ColorSelector'
import ProductCard from '../components/ProductCard'
import type { Route } from '../components/Navbar'

type Note = { id: string; author: string; text: string }

type Props = {
  color: Colorway
  onColorChange: (c: Colorway) => void
  onNavigate: (r: Route) => void
  onAddToCart: (p: Product, c: Colorway) => void
}

export default function Home({ color, onColorChange, onNavigate, onAddToCart }: Props) {
  const [notes, setNotes] = usePersist<Note[]>('sa-notes', [])
  const [author, setAuthor] = useState('')
  const [text, setText] = useState('')

  const submitNote = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setNotes((prev) => [{ id: `n-${Date.now()}`, author: author.trim() || 'Visitor', text: text.trim() }, ...prev])
    setAuthor('')
    setText('')
  }

  return (
    <div>
      {/* Full-screen Cinematic Hero */}
      <section className="relative overflow-hidden px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_40%,rgba(229,190,83,0.14),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="grid gap-6 lg:col-span-5"
          >
            <div className="flex items-center gap-4">
              <img src={saLogoUrl} alt="SA AUDIO monogram" className="h-16 w-16 object-contain" />
              <div>
                <p className="text-xs font-bold tracking-[0.28em] text-[var(--accent)]">SA AUDIO</p>
                <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Precision Personal Audio</p>
              </div>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
              SOUND BEYOND <span className="text-[var(--accent)]">LIMITS.</span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[var(--muted)]">
              Four distinct acoustic instruments crafted in obsidian, pearl, cobalt, forest, crimson and midnight
              finishes — every one interactive in real-time 3D.
            </p>

            <ColorSelector value={color} onChange={onColorChange} />

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/products')}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
              >
                Explore Collection <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/buds-pro')}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:border-[var(--accent)]"
              >
                Inspect SA Buds Pro
              </button>
            </div>
          </motion.div>

          <div className="lg:col-span-7">
            <ProductViewer slug="buds-pro" colorway={color} autoRotate className="min-h-[420px] sm:min-h-[520px]" />
            <p className="mt-2 text-center text-xs text-[var(--muted)]">
              Drag to rotate 360° · Scroll to zoom · Click charging case to open or close lid
            </p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">The Collection</p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Four Instruments. Live in 3D.</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/products')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            View all products <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {products.map((p) => (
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

      {/* Brand Story */}
      <section className="border-y border-white/10 bg-[var(--surface)]/50 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Brand Story</p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              Engineered to disappear. Built to endure.
            </h2>
          </div>
          <p className="text-base leading-relaxed text-[var(--muted)]">
            SA AUDIO began with a straightforward goal: pair balanced, fatigue-free acoustic tuning with tactile,
            jewellery-grade hardware. From the contoured pebble case of Buds Pro to the balanced collar of NeckBand X and
            the machined sliders of Headphones Max, every surface is shaped for daily listening.
          </p>
        </div>
      </section>

      {/* Technology Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Technology</p>
          <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Inside Every SA AUDIO Device</h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Sparkles,
              title: 'Acoustic Tuning',
              desc: 'Custom dynamic transducers paired with micro-perforated acoustic mesh for clean midrange and controlled bass.',
            },
            {
              icon: Cpu,
              title: 'Active Noise Control',
              desc: 'Feedforward and feedback microphone ports sample ambient rumble without colouring the music.',
            },
            {
              icon: Headphones,
              title: 'Ergonomic Geometry',
              desc: 'Angled nozzles, memory-foam ear pads and balanced neckband modules distribute weight naturally.',
            },
            {
              icon: ShieldCheck,
              title: 'Durable Contacts',
              desc: 'Gold-plated charging pins, USB-C ports and reinforced Y-splitters designed for everyday carry.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-[var(--surface)]/70 p-6">
              <item.icon className="h-6 w-6 text-[var(--accent)]" />
              <h3 className="mt-4 text-lg font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Honest Visitor Impressions (Browser-Saved, No Invented Testimonials) */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/10 bg-[var(--surface)]/70 p-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Visitor Impressions</p>
            <h2 className="mt-2 text-2xl font-bold text-white">Share Your Thoughts</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              SA AUDIO is a concept showcase — we do not publish invented reviews or ratings. Notes you leave here are
              saved locally in your browser.
            </p>
          </div>

          <form onSubmit={submitNote} className="mt-6 grid gap-3 sm:grid-cols-[200px_1fr_auto]">
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name (optional)"
              aria-label="Your name"
              className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Leave a note on the 3D designs or colourways…"
              aria-label="Your note"
              className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-black transition hover:brightness-110"
            >
              Post Note
            </button>
          </form>

          {notes.length > 0 && (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {notes.map((n) => (
                <li
                  key={n.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-black/30 p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-white">
                      {n.author} <span className="text-xs font-normal text-[var(--muted)]">· Saved in browser</span>
                    </p>
                    <p className="mt-1 text-sm text-[var(--muted)]">{n.text}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete note"
                    onClick={() => setNotes((prev) => prev.filter((x) => x.id !== n.id))}
                    className="rounded-full p-1.5 text-[var(--muted)] hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
