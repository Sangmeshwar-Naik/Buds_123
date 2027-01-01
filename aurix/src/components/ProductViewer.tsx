import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { Colorway } from '../data/colorways'
import type { ProductSlug } from '../data/products'
import { useOnScreen } from '../lib/hooks'
import EarbudsModel from '../models/EarbudsModel'
import NeckbandModel from '../models/NeckbandModel'
import HeadphonesModel from '../models/HeadphonesModel'
import WiredEarphonesModel from '../models/WiredEarphonesModel'

export type CameraPreset = 'reset' | 'front' | 'side' | 'back' | 'top' | 'bottom' | 'closeup'

const PRESET_VIEWS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  reset: { pos: [0.8, 0.7, 6.2], target: [0, -0.1, 0] },
  front: { pos: [0, 0.25, 6.2], target: [0, -0.1, 0] },
  side: { pos: [6.2, 0.3, 0], target: [0, -0.1, 0] },
  back: { pos: [0, 0.35, -6.2], target: [0, -0.1, 0] },
  top: { pos: [0, 6.2, 0.5], target: [0, 0, 0] },
  bottom: { pos: [0, -5.8, 1.4], target: [0, -0.2, 0] },
  closeup: { pos: [0.4, 0.35, 3.6], target: [0, 0.05, 0] },
}

function CameraRig({
  preset,
  presetTick,
  compact,
  autoRotate,
}: {
  preset: CameraPreset
  presetTick: number
  compact: boolean
  autoRotate: boolean
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const { camera } = useThree()
  const animating = useRef(false)
  const goalPos = useRef(new THREE.Vector3(...PRESET_VIEWS.reset.pos))
  const goalTarget = useRef(new THREE.Vector3(...PRESET_VIEWS.reset.target))

  useEffect(() => {
    const view = PRESET_VIEWS[preset]
    goalPos.current.set(...view.pos)
    goalTarget.current.set(...view.target)
    animating.current = true
  }, [preset, presetTick])

  useFrame((_, delta) => {
    const ctrl = controlsRef.current
    if (!ctrl) return
    if (animating.current) {
      const k = Math.min(1, delta * 5.5)
      camera.position.lerp(goalPos.current, k)
      ctrl.target.lerp(goalTarget.current, k)
      ctrl.update()
      if (camera.position.distanceTo(goalPos.current) < 0.03) {
        animating.current = false
      }
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={!compact}
      enableZoom={!compact}
      minDistance={2.8}
      maxDistance={10.5}
      autoRotate={autoRotate}
      autoRotateSpeed={1.15}
      onStart={() => {
        animating.current = false
      }}
    />
  )
}

class GlBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-[var(--muted)]">
          3D preview requires WebGL, which is disabled in this browser.
        </div>
      )
    }
    return this.props.children
  }
}

type Props = {
  slug: ProductSlug
  colorway: Colorway
  compact?: boolean
  explode?: number
  activePart?: string | null
  preset?: CameraPreset
  presetTick?: number
  autoRotate?: boolean
  lidOpen?: boolean
  onToggleLid?: () => void
  className?: string
}

export default function ProductViewer({
  slug,
  colorway,
  compact = false,
  explode = 0,
  activePart = null,
  preset = 'reset',
  presetTick = 0,
  autoRotate = true,
  lidOpen = true,
  onToggleLid,
  className = '',
}: Props) {
  const [wrapRef, inView] = useOnScreen<HTMLDivElement>()
  const [ready, setReady] = useState(false)

  return (
    <div
      ref={wrapRef}
      className={`relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_45%,rgba(229,190,83,0.12),rgba(10,12,18,0.9)_70%)] ${className}`}
      style={{ minHeight: compact ? 250 : 440 }}
    >
      {!ready && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-4 py-2 text-xs text-[var(--muted)] backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent)]" />
            Loading 3D studio…
          </div>
        </div>
      )}
      <GlBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          frameloop={inView ? 'always' : 'never'}
          camera={{ position: PRESET_VIEWS.reset.pos, fov: 32 }}
          onCreated={() => setReady(true)}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.35} />
          <directionalLight position={[4, 6, 5]} intensity={1.7} color="#fff7e6" castShadow />
          <directionalLight position={[-5, 3, -4]} intensity={1.4} color="#a9c2ff" />
          <directionalLight position={[0, -4, 3]} intensity={0.55} color="#ffdca8" />

          <Environment resolution={256}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer form="circle" intensity={3.5} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} color="#fff6df" />
              <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} color="#d6e2ff" />
              <Lightformer form="ring" intensity={1.5} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} color="#ffe3a3" />
            </group>
          </Environment>

          <Suspense fallback={null}>
            {slug === 'buds-pro' && (
              <EarbudsModel
                colorway={colorway}
                explode={explode}
                activePart={activePart}
                lidOpen={lidOpen}
                onToggleLid={onToggleLid}
              />
            )}
            {slug === 'neckband-x' && <NeckbandModel colorway={colorway} explode={explode} activePart={activePart} />}
            {slug === 'headphones-max' && <HeadphonesModel colorway={colorway} explode={explode} activePart={activePart} />}
            {slug === 'wired-earphones' && (
              <WiredEarphonesModel colorway={colorway} explode={explode} activePart={activePart} />
            )}
          </Suspense>

          <ContactShadows position={[0, -2.25, 0]} opacity={0.45} scale={9} blur={2.4} far={4.5} />
          <CameraRig preset={preset} presetTick={presetTick} compact={compact} autoRotate={autoRotate} />
        </Canvas>
      </GlBoundary>
    </div>
  )
}
