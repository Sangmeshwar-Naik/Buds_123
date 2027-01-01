import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Colorway } from '../data/colorways'
import { useProductMaterials, useSaLogoTexture } from './Materials'

type Props = {
  colorway: Colorway
  explode?: number
  activePart?: string | null
}

const H = Math.PI / 2

export default function HeadphonesModel({ colorway, explode = 0, activePart }: Props) {
  const mats = useProductMaterials(colorway)
  const logoTex = useSaLogoTexture()

  const bandGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [-1.32, 0.3, 0],
        [-1.22, 1.08, 0],
        [-0.68, 1.56, 0],
        [0, 1.7, 0],
        [0.68, 1.56, 0],
        [1.22, 1.08, 0],
        [1.32, 0.3, 0],
      ].map((p) => new THREE.Vector3(...p)),
    )
    return new THREE.TubeGeometry(curve, 90, 0.13, 16)
  }, [])

  const cushionGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [-0.94, 1.32, 0],
        [-0.5, 1.52, 0],
        [0, 1.58, 0],
        [0.5, 1.52, 0],
        [0.94, 1.32, 0],
      ].map((p) => new THREE.Vector3(...p)),
    )
    return new THREE.TubeGeometry(curve, 64, 0.12, 14)
  }, [])

  const yokeGeos = useMemo(() => {
    return ([-1, 1] as const).map((s) => {
      const curve = new THREE.CatmullRomCurve3(
        [
          [s * 1.32, 0.16, 0],
          [s * 1.4, -0.18, -0.18],
          [s * 1.36, -0.58, -0.22],
        ].map((p) => new THREE.Vector3(...p)),
      )
      return new THREE.TubeGeometry(curve, 32, 0.055, 12)
    })
  }, [])

  const sliderGeo = useMemo(() => new RoundedBoxGeometry(0.22, 0.34, 0.44, 4, 0.06), [])
  const hingeGeo = useMemo(() => new RoundedBoxGeometry(0.18, 0.14, 0.24, 3, 0.04), [])

  const lift = (id: string) => (activePart === id ? 0.28 * explode : 0)

  return (
    <group position={[0, 0.05, 0]} scale={1.04}>
      {/* Adjustable Headband + Inner Cushion */}
      <group position={[0, explode * 0.65 + lift('headband'), 0]}>
        <mesh geometry={bandGeo} material={mats.body} scale={[1, 1, 2.15]} castShadow receiveShadow />
        <mesh geometry={cushionGeo} material={mats.soft} scale={[1, 1, 1.75]} />
      </group>

      {/* Symmetrical Metallic Sliders, Folding Hinges & Rotating Yokes */}
      {([-1, 1] as const).map((s, idx) => (
        <group key={s} position={[s * explode * 0.2, explode * 0.25, 0]}>
          <mesh geometry={sliderGeo} material={mats.metal} position={[s * 1.32, 0.32, 0]} castShadow />
          <mesh geometry={hingeGeo} material={mats.metal} position={[s * 1.32, 0.14, 0]} />
          <mesh geometry={yokeGeos[idx]} material={mats.metal} castShadow />
        </group>
      ))}

      {/* Symmetrical Left & Right Acoustic Earcups */}
      {([-1, 1] as const).map((s) => (
        <group key={s} position={[s * 1.18, -0.62, 0]} rotation={[0, 0, -s * 0.16]}>
          {/* Plush Memory-Foam Cushion + Driver Scrim */}
          <group position={[-s * (explode * 0.95), lift('cushions'), 0]}>
            <mesh material={mats.soft} position={[-s * 0.2, 0, 0]} rotation={[0, H, 0]} scale={[1, 1.26, 1]} castShadow>
              <torusGeometry args={[0.55, 0.22, 24, 48]} />
            </mesh>
            <mesh material={mats.mesh} position={[-s * 0.22, 0, 0]} rotation={[0, -s * H, 0]} scale={[1, 1.24, 1]}>
              <circleGeometry args={[0.46, 36]} />
            </mesh>
          </group>

          {/* 40 mm Speaker Driver */}
          {explode > 0.05 && (
            <group position={[-s * (explode * 0.35), lift('driver'), 0]}>
              <mesh material={mats.metal} rotation={[0, 0, s * H]} scale={[1.15, 1, 1]}>
                <coneGeometry args={[0.44, 0.18, 36, 1, true]} />
              </mesh>
              <mesh material={mats.copper} rotation={[0, H, 0]} scale={[1, 1.15, 1]}>
                <torusGeometry args={[0.44, 0.04, 12, 36]} />
              </mesh>
            </group>
          )}

          {/* Internal PCB (Right) & Battery (Left) */}
          {explode > 0.05 && (
            <mesh
              material={s === 1 ? mats.pcb : mats.metal}
              position={[s * (explode * 0.2), lift(s === 1 ? 'pcb' : 'battery'), 0]}
              rotation={[0, 0, H]}
              scale={[1.1, 1, 1]}
            >
              <cylinderGeometry args={[0.42, 0.42, 0.08, 32]} />
            </mesh>
          )}

          {/* Outer Earcup Shell + Metallic Halo Ring + Original SA Logo */}
          <group position={[s * (explode * 0.85), lift('shell'), 0]}>
            <mesh material={mats.body} rotation={[0, 0, H]} scale={[1.24, 1, 1]} castShadow receiveShadow>
              <cylinderGeometry args={[0.68, 0.68, 0.32, 48]} />
            </mesh>
            <mesh material={mats.body} position={[s * 0.18, 0, 0]} rotation={[0, 0, -s * H]} scale={[1.24, 1, 1]}>
              <cylinderGeometry args={[0.54, 0.66, 0.1, 48]} />
            </mesh>
            <mesh material={mats.metal} position={[s * 0.19, 0, 0]} rotation={[0, H, 0]} scale={[1, 1.24, 1]}>
              <torusGeometry args={[0.58, 0.036, 14, 48]} />
            </mesh>
            <mesh material={mats.glow} position={[s * 0.21, 0, 0]} rotation={[0, H, 0]} scale={[1, 1.24, 1]}>
              <torusGeometry args={[0.53, 0.02, 12, 48]} />
            </mesh>
            <mesh position={[s * 0.255, 0, 0]} rotation={[0, s * H, 0]}>
              <planeGeometry args={[0.5, 0.5]} />
              <meshBasicMaterial map={logoTex} transparent depthWrite={false} />
            </mesh>
            {/* Microphone Opening */}
            <mesh material={mats.mesh} position={[s * 0.16, -0.42, 0.34]}>
              <cylinderGeometry args={[0.025, 0.025, 0.05, 12]} />
            </mesh>
          </group>

          {/* Volume Controls, Power Button & USB-C Port */}
          <group position={[s * (explode * 1.15), lift('buttons'), 0]}>
            {s === 1 ? (
              <>
                <mesh material={mats.metal} position={[0, -0.74, 0.16]}>
                  <boxGeometry args={[0.09, 0.22, 0.08]} />
                </mesh>
                <mesh material={mats.glow} position={[0, -0.76, -0.14]}>
                  <cylinderGeometry args={[0.04, 0.04, 0.06, 16]} />
                </mesh>
              </>
            ) : (
              <mesh material={mats.mesh} position={[0, -0.78, 0]}>
                <boxGeometry args={[0.09, 0.04, 0.2]} />
              </mesh>
            )}
          </group>
        </group>
      ))}
    </group>
  )
}
