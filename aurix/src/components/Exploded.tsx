import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Colorway } from '../data'
import { disposeObject, explodedBud, makeStage, type Part } from '../lib/models'
import { useOnScreen } from '../lib/hooks'

export default function Exploded({ color }: { color: Colorway }) {
  const [ref, visible] = useOnScreen<HTMLDivElement>()
  const [amount, setAmount] = useState(0.7)
  const [active, setActive] = useState('driver')
  const [list, setList] = useState<{ id: string; name: string; note: string }[]>([])
  const live = useRef({ visible, amount, active, parts: [] as Part[] })
  live.current.visible = visible
  live.current.amount = amount
  live.current.active = active
  const scene = useRef<THREE.Scene>(null)

  useEffect(() => {
    const host = ref.current!
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }) } catch { return }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    host.appendChild(renderer.domElement)
    scene.current = makeStage(renderer)
    const s = scene.current
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host
      renderer.setSize(w, h)
      camera.aspect = w / h
      // keep the whole exploded stack in frame on narrow screens
      const dist = Math.max(8.6, 15.5 / (w / h))
      camera.position.set(0, dist * 0.12, dist)
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()
    let frame = 0, shown = 0
    const loop = () => {
      frame = requestAnimationFrame(loop)
      const l = live.current
      if (!l.visible) return
      shown += (l.amount - shown) * 0.09
      for (const p of l.parts) {
        p.object.position.x = THREE.MathUtils.lerp(p.home, p.spread, shown)
        const lift = p.id === l.active ? 0.45 * shown : 0
        p.object.position.y += (lift - p.object.position.y) * 0.15
      }
      renderer.render(s, camera)
    }
    loop()
    return () => {
      cancelAnimationFrame(frame); ro.disconnect()
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove()
    }
  }, [])

  useEffect(() => {
    const s = scene.current
    if (!s) return
    const { root, parts } = explodedBud(color)
    root.rotation.y = -0.55
    s.add(root)
    live.current.parts = parts
    setList(parts.map(({ id, name, note }) => ({ id, name, note })))
    return () => { s.remove(root); disposeObject(root) }
  }, [color])

  const current = list.find((p) => p.id === active)
  return (
    <section className="exploded pad" id="inside">
      <div className="head"><h2>Take it apart</h2><p>Seven layers in a 5-gram earbud. Slide to separate them, then pick one.</p></div>
      <div className="stage" ref={ref} role="img" aria-label="Exploded view of an earbud" />
      <label className="slider">Assembled
        <input type="range" min={0} max={1} step={0.01} value={amount} onChange={(e) => setAmount(+e.target.value)} aria-label="Separate the layers" />
        Exploded
      </label>
      <div className="chips">
        {list.map((p) => (
          <button key={p.id} aria-pressed={active === p.id} onClick={() => { setActive(p.id); setAmount((a) => Math.max(a, 0.7)) }}>{p.name}</button>
        ))}
      </div>
      <p className="part-note" aria-live="polite">{current?.note}</p>
    </section>
  )
}
