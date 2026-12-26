import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useMotionValueEvent, useScroll } from 'framer-motion'
import type { Colorway } from '../data'
import { disposeObject, makeStage, singleBud, type ModelMaterials } from '../lib/models'
import { useOnScreen } from '../lib/hooks'
import { thumb } from '../lib/thumbs'

const chapters = [
  {
    id: 'anc',
    eyebrow: '01 / Noise cancelling',
    title: 'Quiet on demand',
    body: 'Dual outward and inward microphones sample ambient rumble and invert it before it reaches your eardrum.',
    ry: 0.45,
    rx: 0.12,
    z: 6.2,
  },
  {
    id: 'battery',
    eyebrow: '02 / Battery',
    title: 'Power in the stem',
    body: 'A compact cell tucked inside the stem delivers up to 8 hours per charge and 32 hours with the pocket case.',
    ry: 2.35,
    rx: -0.22,
    z: 5.5,
  },
  {
    id: 'fit',
    eyebrow: '03 / Fit',
    title: 'Sealed without pressure',
    body: 'An angled acoustic nozzle and soft silicone tip follow the ear canal so bass stays full and the bud stays put.',
    ry: -1.35,
    rx: 0.18,
    z: 4.9,
  },
] as const

export default function Story({ color }: { color: Colorway }) {
  const sectionRef = useRef<HTMLElement>(null)
  const [stageRef, visible] = useOnScreen<HTMLDivElement>()
  const [chapter, setChapter] = useState(0)
  const [noGl, setNoGl] = useState(false)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })

  const state = useRef({
    visible: false,
    progress: 0,
    targetBody: new THREE.Color(color.body),
    targetAccent: new THREE.Color(color.accent),
    model: undefined as THREE.Group | undefined,
  })
  state.current.visible = visible
  state.current.targetBody.set(color.body)
  state.current.targetAccent.set(color.accent)

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    state.current.progress = v
    const idx = Math.min(chapters.length - 1, Math.floor(v * chapters.length))
    setChapter((prev) => (prev === idx ? prev : idx))
  })

  useEffect(() => {
    const host = stageRef.current!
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

    const scene = makeStage(renderer)
    const model = singleBud(color)
    scene.add(model)
    state.current.model = model

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host
      if (!w || !h) return
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let curRy = chapters[0].ry
    let curRx = chapters[0].rx
    let curZ = chapters[0].z
    let frame = 0

    const loop = () => {
      frame = requestAnimationFrame(loop)
      const s = state.current
      if (!s.visible || !s.model) return

      const mats = s.model.userData.mats as ModelMaterials | undefined
      if (mats) {
        const rate = calm ? 1 : 0.1
        mats.body.color.lerp(s.targetBody, rate)
        mats.glow.color.lerp(s.targetAccent, rate)
        mats.glow.emissive.lerp(s.targetAccent, rate)
      }

      const scaled = s.progress * (chapters.length - 1)
      const i0 = Math.min(chapters.length - 2, Math.floor(scaled))
      const t = scaled - i0
      const a = chapters[i0], b = chapters[i0 + 1]
      const targetRy = THREE.MathUtils.lerp(a.ry, b.ry, t)
      const targetRx = THREE.MathUtils.lerp(a.rx, b.rx, t)
      const targetZ = THREE.MathUtils.lerp(a.z, b.z, t)

      const k = calm ? 1 : 0.1
      curRy += (targetRy - curRy) * k
      curRx += (targetRx - curRx) * k
      curZ += (targetZ - curZ) * k

      s.model.rotation.set(curRx, curRy, 0)
      camera.position.set(0, 0.15, curZ / Math.min(camera.aspect, 1.15))
      camera.lookAt(0, -0.15, 0)
      renderer.render(scene, camera)
    }
    loop()

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      scene.remove(model)
      disposeObject(model)
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
      state.current.model = undefined
    }
  }, [])

  const jumpTo = (i: number) => {
    setChapter(i)
    state.current.progress = i / (chapters.length - 1)
    const el = document.getElementById(`story-ch-${i}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <section className="story pad" id="story" ref={sectionRef}>
      <div className="head">
        <h2>Three millimetres of engineering</h2>
        <p>Scroll to inspect noise cancelling, battery and ergonomic fit on one 3D earbud.</p>
      </div>
      <div className="story-grid">
        <div className="story-stage-wrap">
          <div className="story-stage" ref={stageRef} role="img" aria-label={`3D earbud highlighting ${chapters[chapter].title}`}>
            {noGl && <img src={thumb('stem', color)} alt="AURIX Buds Pro earbud" />}
          </div>
          <div className="chips story-nav" role="tablist" aria-label="Story chapters">
            {chapters.map((c, i) => (
              <button key={c.id} role="tab" aria-selected={chapter === i} aria-pressed={chapter === i} onClick={() => jumpTo(i)}>
                {c.title}
              </button>
            ))}
          </div>
        </div>
        <div className="story-steps">
          {chapters.map((c, i) => (
            <article key={c.id} id={`story-ch-${i}`} className={'story-card' + (chapter === i ? ' active' : '')}>
              <span className="eyebrow">{c.eyebrow}</span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
