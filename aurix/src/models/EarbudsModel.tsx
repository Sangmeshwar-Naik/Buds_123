import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Colorway } from '../data/colorways'
import { createEarTipGeometry, roundedRectShape, useProductMaterials, useSaLogoTexture } from './Materials'

type Props = {
  colorway: Colorway
  explode?: number
  activePart?: string | null
  lidOpen?: boolean
  onToggleLid?: () => void
}

const H = Math.PI / 2

function SingleEarbud({
  side,
  mats,
  logoTex,
  explode,
  activePart,
}: {
  side: -1 | 1
  mats: ReturnType<typeof useProductMaterials>
  logoTex: THREE.Texture
  explode: number
  activePart?: string | null
}) {
  const tipGeo = useMemo(() => createEarTipGeometry(), [])
  const stemGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedRectShape(0.34, 1.32, 0.17), {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.05,
      bevelSegments: 5,
    })
    g.center()
    return g
  }, [])
  const trimGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedRectShape(0.28, 1.18, 0.14), {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
    g.center()
    return g
  }, [])
  const faceGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedRectShape(0.22, 1.12, 0.11), { depth: 0.02, bevelEnabled: false })
    g.center()
    return g
  }, [])

  const lift = (id: string) => (activePart === id ? 0.28 * explode : 0)

  return (
    <group>
      {/* Silicone Tip */}
      <group position={[-0.78 - explode * 1.45, 0.15 + lift('tip'), -0.08]}>
        <mesh geometry={tipGeo} material={mats.soft} rotation={[0, 0, H - 0.14]} scale={0.95} castShadow />
      </group>

      {/* Acoustic Mesh */}
      <group position={[-0.6 - explode * 0.95, 0.11 + lift('mesh'), -0.08]}>
        <mesh material={mats.body} rotation={[0, 0, H - 0.14]} castShadow>
          <cylinderGeometry args={[0.23, 0.29, 0.36, 32]} />
        </mesh>
        <mesh material={mats.mesh} position={[-0.2, 0.03, 0]} rotation={[0, -H, 0]}>
          <circleGeometry args={[0.17, 24]} />
        </mesh>
      </group>

      {/* 11 mm Speaker Driver */}
      {explode > 0.05 && (
        <group position={[-0.3 - explode * 0.45, 0.08 + lift('driver'), -0.05]}>
          <mesh material={mats.metal} rotation={[0, 0, -H]}>
            <coneGeometry args={[0.38, 0.18, 36, 1, true]} />
          </mesh>
          <mesh material={mats.copper} position={[0.08, 0, 0]} rotation={[0, H, 0]}>
            <torusGeometry args={[0.38, 0.035, 12, 36]} />
          </mesh>
          <mesh material={mats.copper} position={[0.15, 0, 0]} rotation={[0, 0, H]}>
            <cylinderGeometry args={[0.15, 0.15, 0.14, 24]} />
          </mesh>
        </group>
      )}

      {/* Internal PCB */}
      {explode > 0.05 && (
        <group position={[-0.05 + explode * 0.05, 0.06 + lift('pcb'), 0]}>
          <mesh material={mats.pcb} rotation={[0, 0, H]}>
            <cylinderGeometry args={[0.4, 0.4, 0.06, 32]} />
          </mesh>
          <mesh material={mats.mesh} position={[0.05, 0.15, 0.12]}>
            <boxGeometry args={[0.05, 0.14, 0.14]} />
          </mesh>
          <mesh material={mats.mesh} position={[0.05, -0.14, -0.1]}>
            <boxGeometry args={[0.05, 0.12, 0.14]} />
          </mesh>
        </group>
      )}

      {/* Internal Coin-Cell Battery */}
      {explode > 0.05 && (
        <group position={[0.12 + explode * 0.55, 0.04 + lift('battery'), 0.02]}>
          <mesh material={mats.metal} rotation={[0, 0, H]}>
            <cylinderGeometry args={[0.34, 0.34, 0.18, 32]} />
          </mesh>
          <mesh material={mats.copper} position={[0.1, 0, 0]} rotation={[0, H, 0]}>
            <torusGeometry args={[0.22, 0.02, 8, 32]} />
          </mesh>
        </group>
      )}

      {/* Outer Acoustic Shell + Microphone Openings */}
      <group position={[-0.12 + explode * 1.0, 0.06 + lift('shell'), -0.05]}>
        <mesh material={mats.body} scale={[0.92, 1.05, 0.88]} castShadow receiveShadow>
          <sphereGeometry args={[0.54, 48, 36]} />
        </mesh>
        {/* ANC & Voice Mic Ports */}
        <mesh material={mats.mesh} position={[0.1, 0.46, 0.1]} rotation={[0.2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.05, 16]} />
        </mesh>
        <mesh material={mats.mesh} position={[-0.08, -0.44, 0.14]}>
          <cylinderGeometry args={[0.035, 0.035, 0.05, 16]} />
        </mesh>
      </group>

      {/* Touch Panel Stem + Gold Trim + Original SA Logo */}
      <group
        position={[0.12 + explode * 1.55, -0.48 + lift('touch'), 0.16]}
        rotation={[0.06, side * 0.12, side * 0.12]}
      >
        <mesh geometry={stemGeo} material={mats.body} castShadow />
        <mesh geometry={trimGeo} material={mats.metal} position={[0, 0, 0.165]} />
        <mesh geometry={faceGeo} material={mats.body} position={[0, 0, 0.18]} />
        <mesh position={[0, 0.3, 0.2]}>
          <planeGeometry args={[0.26, 0.26]} />
          <meshBasicMaterial map={logoTex} transparent depthWrite={false} />
        </mesh>
        <mesh material={mats.glow} position={[0, -0.4, 0.195]}>
          <boxGeometry args={[0.05, 0.18, 0.025]} />
        </mesh>
      </group>
    </group>
  )
}

export default function EarbudsModel({ colorway, explode = 0, activePart, lidOpen = true, onToggleLid }: Props) {
  const mats = useProductMaterials(colorway)
  const logoTex = useSaLogoTexture()
  const lidRef = useRef<THREE.Group>(null)
  const budLRef = useRef<THREE.Group>(null)
  const budRRef = useRef<THREE.Group>(null)
  const caseBodyGeo = useMemo(() => new RoundedBoxGeometry(2.5, 1.2, 1.25, 10, 0.52), [])
  const caseLipGeo = useMemo(() => new RoundedBoxGeometry(2.52, 0.055, 1.26, 6, 0.025), [])
  const caseTrayGeo = useMemo(() => new RoundedBoxGeometry(2.36, 0.14, 1.12, 6, 0.45), [])
  const caseLidGeo = useMemo(() => new RoundedBoxGeometry(2.5, 0.62, 1.25, 10, 0.3), [])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const targetLid = lidOpen ? -1.72 : 0
    if (lidRef.current) {
      lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetLid, Math.min(1, delta * 6))
    }
    if (budLRef.current && budRRef.current && explode < 0.05) {
      budLRef.current.position.y = 0.52 + Math.sin(t * 1.6) * 0.045
      budRRef.current.position.y = 0.62 + Math.sin(t * 1.6 + 1.3) * 0.045
    }
  })

  const showCase = explode < 0.25

  return (
    <group>
      {/* Left Earbud (when exploded, centered solo for inspection) */}
      <group
        ref={budLRef}
        position={explode > 0.05 ? [0, 0.15, 0] : [-0.92, 0.52, -0.14]}
        rotation={explode > 0.05 ? [0.1, -0.35, 0] : [0.12, Math.PI + 0.4, 0.1]}
        scale={explode > 0.05 ? 1.22 : 1}
      >
        <SingleEarbud side={-1} mats={mats} logoTex={logoTex} explode={explode} activePart={activePart} />
      </group>

      {/* Right Earbud (hidden in exploded mode so single bud layers are crystal clear) */}
      {explode < 0.05 && (
        <group ref={budRRef} position={[0.92, 0.62, 0.14]} rotation={[0.12, -0.4, -0.1]}>
          <SingleEarbud side={1} mats={mats} logoTex={logoTex} explode={0} activePart={activePart} />
        </group>
      )}

      {/* Charging Case */}
      {showCase && (
        <group
          position={[0, -1.08, -0.18]}
          scale={0.94 * (1 - explode * 3)}
          onClick={(e) => {
            e.stopPropagation()
            onToggleLid?.()
          }}
        >
          <mesh geometry={caseBodyGeo} material={mats.body} position={[0, -0.32, 0]} castShadow receiveShadow />
          <mesh geometry={caseLipGeo} material={mats.metal} position={[0, 0.25, 0]} />
          <mesh geometry={caseTrayGeo} material={mats.mesh} position={[0, 0.22, 0]} />

          {/* Sculpted Bud Wells + 2 Gold Charging Contacts per Earbud */}
          {([-0.52, 0.52] as const).map((sx) => (
            <group key={sx} position={[sx, 0.24, 0.02]}>
              <mesh material={mats.mesh} scale={[0.95, 0.35, 0.85]}>
                <sphereGeometry args={[0.4, 24, 16]} />
              </mesh>
              <mesh material={mats.goldPlug} position={[-0.08, -0.02, 0]}>
                <cylinderGeometry args={[0.032, 0.032, 0.08, 12]} />
              </mesh>
              <mesh material={mats.goldPlug} position={[0.08, -0.02, 0]}>
                <cylinderGeometry args={[0.032, 0.032, 0.08, 12]} />
              </mesh>
            </group>
          ))}

          {/* Hinged Lid */}
          <group ref={lidRef} position={[0, 0.28, -0.625]}>
            <mesh geometry={caseLidGeo} material={mats.body} position={[0, 0.28, 0.625]} castShadow />
            {([-0.52, 0.52] as const).map((sx) => (
              <mesh key={sx} material={mats.mesh} position={[sx, 0.06, 0.625]} scale={[0.95, 0.3, 0.82]}>
                <sphereGeometry args={[0.4, 24, 16]} />
              </mesh>
            ))}
          </group>

          {/* Front SA Logo & Battery Indicator LED */}
          <mesh position={[0, -0.18, 0.64]}>
            <planeGeometry args={[0.46, 0.46]} />
            <meshBasicMaterial map={logoTex} transparent depthWrite={false} />
          </mesh>
          <mesh material={mats.glow} position={[0, -0.5, 0.635]}>
            <boxGeometry args={[0.3, 0.045, 0.025]} />
          </mesh>

          {/* Bottom USB-C Charging Port */}
          <group position={[0, -0.92, 0]}>
            <mesh material={mats.metal}>
              <boxGeometry args={[0.36, 0.03, 0.14]} />
            </mesh>
            <mesh material={mats.mesh} position={[0, -0.005, 0]}>
              <boxGeometry args={[0.28, 0.035, 0.09]} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  )
}
