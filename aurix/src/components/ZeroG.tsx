import { useEffect, useRef, useState } from 'react'
import { products, type Colorway, type Product } from '../data'
import { thumb } from '../lib/thumbs'
import { useOnScreen } from '../lib/hooks'

type Body = { x: number; y: number; vx: number; vy: number; a: number; va: number }
type Props = { color: Colorway; onOpen: (p: Product) => void }

/** Products floating in zero gravity. Drag to throw, tap to open. */
export default function ZeroG({ color, onOpen }: Props) {
  const [ref, visible] = useOnScreen<HTMLDivElement>()
  const els = useRef<(HTMLButtonElement | null)[]>([])
  const bodies = useRef<Body[]>([])
  const held = useRef<{ i: number; px: number; py: number; moved: number } | null>(null)
  const [gravity, setGravity] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const live = useRef({ visible, gravity })
  live.current = { visible, gravity }

  useEffect(() => { if (visible) setImages(products.map((p) => thumb(p.kind, color))) }, [visible, color])

  useEffect(() => {
    const box = ref.current!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    bodies.current = products.map((_, i) => ({
      x: ((i % 3) + 0.5) * (box.clientWidth / 3), y: (Math.floor(i / 3) + 0.5) * (box.clientHeight / 2),
      vx: calm ? 0 : Math.cos(i * 2.4) * 0.9, vy: calm ? 0 : Math.sin(i * 2.4) * 0.9, a: 0, va: calm ? 0 : (i % 2 ? 0.2 : -0.2),
    }))
    let frame = 0
    const loop = () => {
      frame = requestAnimationFrame(loop)
      if (!live.current.visible) return
      const W = box.clientWidth, H = box.clientHeight
      const r = (els.current[0]?.offsetWidth ?? 150) / 2
      const list = bodies.current
      list.forEach((b, i) => {
        if (held.current?.i === i) return
        if (live.current.gravity) { b.vy += 0.45; b.vx *= 0.99; b.va = b.vx * 0.6 }
        b.x += b.vx; b.y += b.vy; b.a += b.va
        const bounce = live.current.gravity ? 0.62 : 0.96
        if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx) * bounce }
        if (b.x > W - r) { b.x = W - r; b.vx = -Math.abs(b.vx) * bounce }
        if (b.y < r) { b.y = r; b.vy = Math.abs(b.vy) * bounce }
        if (b.y > H - r) { b.y = H - r; b.vy = -Math.abs(b.vy) * bounce }
        const speed = Math.hypot(b.vx, b.vy)
        if (speed > 2 && !live.current.gravity) { b.vx *= 0.985; b.vy *= 0.985 }
      })
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j]
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, min = r * 1.7
        if (d >= min) continue
        const nx = dx / d, ny = dy / d, push = (min - d) / 2
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
        if (rel < 0) { a.vx += rel * nx; a.vy += rel * ny; b.vx -= rel * nx; b.vy -= rel * ny }
      }
      list.forEach((b, i) => {
        const el = els.current[i]
        if (el) el.style.transform = `translate(${b.x - r}px, ${b.y - r}px) rotate(${b.a}deg)`
      })
    }
    loop()
    return () => cancelAnimationFrame(frame)
  }, [])

  const shake = () => bodies.current.forEach((b) => {
    b.vx = (Math.random() - 0.5) * 24; b.vy = -Math.random() * 18; b.va = (Math.random() - 0.5) * 6
  })
  const local = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  return (
    <section className="zerog pad" id="zerog">
      <div className="head"><h2>Zero gravity</h2><p>Grab a product and throw it. Tap one to see it up close.</p></div>
      <div className="row">
        <button className="btn" aria-pressed={gravity} onClick={() => { setGravity((g) => !g); if (gravity) shake() }}>{gravity ? 'Turn gravity off' : 'Turn gravity on'}</button>
        <button className="btn" onClick={shake}>Shake it up</button>
      </div>
      <div className="space" ref={ref}>
        {products.map((p, i) => (
          <button key={p.id} className="floaty" ref={(el) => { els.current[i] = el }}
            onPointerDown={(e) => { const q = local(e); held.current = { i, px: q.x, py: q.y, moved: 0 }; e.currentTarget.setPointerCapture(e.pointerId) }}
            onPointerMove={(e) => {
              const h = held.current
              if (!h || h.i !== i) return
              const q = local(e), b = bodies.current[i]
              b.vx = q.x - h.px; b.vy = q.y - h.py; b.x += b.vx; b.y += b.vy; b.va = b.vx * 0.2
              h.moved += Math.abs(b.vx) + Math.abs(b.vy); h.px = q.x; h.py = q.y
            }}
            onPointerUp={() => { const h = held.current; held.current = null; if (h && h.moved < 8) onOpen(p) }}
            onPointerCancel={() => (held.current = null)}
            onClick={(e) => e.detail === 0 && onOpen(p)}>
            {images[i] && <img src={images[i]} alt="" draggable={false} />}
            <span>{p.name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
