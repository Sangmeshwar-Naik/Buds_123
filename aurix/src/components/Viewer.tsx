import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Colorway, Kind } from '../data'
import { buildModel, disposeObject, makeStage, setCaseEngraving, type ModelMaterials } from '../lib/models'
import { thumb } from '../lib/thumbs'
import { useOnScreen } from '../lib/hooks'

type Props = { kind: Kind; color: Colorway; label: string; engraving?: string }

/** A live 3D model: drag or use arrow keys to turn it. */
export default function Viewer({ kind, color, label, engraving = '' }: Props) {
  const [ref, visible] = useOnScreen<HTMLDivElement>()
  const [noGl, setNoGl] = useState(false)
  const state = useRef<{
    scene?: THREE.Scene
    model?: THREE.Group
    visible: boolean
    ry: number
    rx: number
    drag: boolean
    vx: number
    targetBody: THREE.Color
    targetAccent: THREE.Color
  }>({
    visible: false,
    ry: -0.3,
    rx: 0,
    drag: false,
    vx: 0,
    targetBody: new THREE.Color(color.body),
    targetAccent: new THREE.Color(color.accent),
  })
  state.current.visible = visible
  state.current.targetBody.set(color.body)
  state.current.targetAccent.set(color.accent)

  useEffect(() => {
    const host = ref.current!
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      setNoGl(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    host.appendChild(renderer.domElement)
    const s = state.current
    const scene = (s.scene = makeStage(renderer))
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.position.set(0, 0.6, w / h < 1 ? 11 / Math.max(w / h, 0.6) : w / h > 1.6 ? 8.4 : 10.2)
      camera.lookAt(0, -0.2, 0)
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()

    let pointerX = 0, pointerY = 0, lastX = 0, lastY = 0
    const down = (e: PointerEvent) => { s.drag = true; lastX = e.clientX; lastY = e.clientY; host.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => {
      pointerX = e.clientX / window.innerWidth - 0.5
      pointerY = e.clientY / window.innerHeight - 0.5
      if (!s.drag) return
      s.vx = (e.clientX - lastX) * 0.01
      s.ry += s.vx
      s.rx = THREE.MathUtils.clamp(s.rx + (e.clientY - lastY) * 0.006, -0.8, 0.8)
      lastX = e.clientX; lastY = e.clientY
    }
    const up = () => (s.drag = false)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') s.ry -= 0.25
      if (e.key === 'ArrowRight') s.ry += 0.25
    }
    host.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    host.addEventListener('pointerup', up)
    host.addEventListener('pointercancel', up)
    host.addEventListener('keydown', key)

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0, born = performance.now()
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (!s.visible || !s.model) return
      const t = now / 1000
      if (!s.drag) { s.ry += s.vx + (calm ? 0 : 0.003); s.vx *= 0.93 }
      const raw = calm ? 1 : Math.min(1, (now - born) / 1700)
      const intro = calm ? 1 : 1 - Math.pow(1 - raw, 4)

      // Smoothly transition colorway materials
      const mats = s.model.userData.mats as ModelMaterials | undefined
      if (mats) {
        const lerpRate = calm ? 1 : 0.1
        mats.body.color.lerp(s.targetBody, lerpRate)
        mats.glow.color.lerp(s.targetAccent, lerpRate)
        mats.glow.emissive.lerp(s.targetAccent, lerpRate)
      }

      // Case opens and earbuds fly out on page load
      const lid = s.model.userData.lid as THREE.Group | undefined
      const budA = s.model.userData.budA as THREE.Group | undefined
      const budB = s.model.userData.budB as THREE.Group | undefined
      if (lid && budA && budB) {
        const lidP = calm ? 1 : 1 - Math.pow(1 - Math.min(1, raw / 0.48), 3)
        lid.rotation.x = THREE.MathUtils.lerp(0, -1.7, lidP)
        const flyRaw = calm ? 1 : Math.max(0, Math.min(1, (raw - 0.22) / 0.78))
        const flyP = calm ? 1 : 1 - Math.pow(1 - flyRaw, 3)
        const arc = Math.sin(flyP * Math.PI) * 0.55
        budA.position.set(
          THREE.MathUtils.lerp(0.38, 1.05, flyP),
          THREE.MathUtils.lerp(-1.45, 0.55, flyP) + arc,
          THREE.MathUtils.lerp(-0.4, 0.2, flyP),
        )
        budB.position.set(
          THREE.MathUtils.lerp(-0.38, -1.05, flyP),
          THREE.MathUtils.lerp(-1.45, 0.25, flyP) + arc * 0.85,
          THREE.MathUtils.lerp(-0.4, -0.2, flyP),
        )
        const budScale = THREE.MathUtils.lerp(0.45, 1, flyP)
        budA.scale.setScalar(budScale)
        budB.scale.setScalar(budScale)
      }

      s.model.rotation.y = s.ry + pointerX * 0.5 - (1 - intro) * 2.2
      s.model.rotation.x = s.rx + pointerY * 0.25
      s.model.position.y = calm ? 0 : Math.sin(t * 1.3) * 0.1
      s.model.scale.setScalar(0.75 + 0.25 * intro)
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      window.removeEventListener('pointermove', move)
      host.removeEventListener('pointerdown', down)
      host.removeEventListener('pointerup', up)
      host.removeEventListener('pointercancel', up)
      host.removeEventListener('keydown', key)
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
      s.scene = undefined
    }
  }, [])

  useEffect(() => {
    const scene = state.current.scene
    if (!scene) return
    const model = buildModel(kind, color)
    setCaseEngraving(model, engraving, color.accent)
    scene.add(model)
    state.current.model = model
    return () => { scene.remove(model); disposeObject(model); state.current.model = undefined }
  }, [kind])

  useEffect(() => {
    if (state.current.model) setCaseEngraving(state.current.model, engraving, color.accent)
  }, [engraving, color])

  return (
    <div className="viewer" ref={ref} tabIndex={0} role="img" aria-label={`${label}. Drag or use arrow keys to rotate.`}>
      {noGl && <img src={thumb(kind, color)} alt="" />}
      {noGl && <p>3D view needs WebGL, which this browser has turned off.</p>}
    </div>
  )
}
