import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Colorway } from '../data/colorways'
import { createEarTipGeometry, useProductMaterials, useSaLogoTexture } from './Materials'

type Props = {
  colorway: Colorway
  explode?: number
  activePart?: string | null
}

const H = Math.PI / 2

export default function WiredEarphonesModel({ colorway, explode = 0, activePart }: Props) {
  const mats = useProductMaterials(colorway)
  const logoTex = useSaLogoTexture()
  const tipGeo = useMemo(() => createEarTipGeometry(), [])

  const upperCables = useMemo(() => {
    return ([-1, 1] as const).map((s) => {
      const curve = new THREE.CatmullRomCurve3(
        [
          [s * 0.72, 0.78, 0],
          [s * 0.82, 0.04, 0.18],
          [s * 0.16, -0.52, 0],
          [0, -0.88, 0],
        ].map((p) => new THREE.Vector3(...p)),
      )
      return new THREE.TubeGeometry(curve, 64, 0.034, 12)
    })
  }, [])

  const lowerCable = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [0, -0.88, 0],
        [0.24, -1.38, 0.18],
        [0.95, -1.56, 0],
        [1.26, -1.16, 0],
      ].map((p) => new THREE.Vector3(...p)),
    )
    return new THREE.TubeGeometry(curve, 64, 0.042, 12)
  }, [])

  const remoteGeo = useMemo(() => new RoundedBoxGeometry(0.22, 0.56, 0.16, 4, 0.06), [])
  const splitterGeo = useMemo(() => new RoundedBoxGeometry(0.24, 0.36, 0.22, 4, 0.09), [])
  const plugBodyGeo = useMemo(() => new RoundedBoxGeometry(0.26, 0.44, 0.2, 4, 0.08), [])

  const lift = (id: string) => (activePart === id ? 0.26 * explode : 0)

  return (
    <group>
      {/* Left & Right Ergonomic In-Ear Earbuds */}
      {([-1, 1] as const).map((s) => (
        <group
          key={s}
          position={[s * 0.72, 1.08 + explode * 0.25, 0]}
          rotation={[0, s * -0.45, 0]}
          scale={1.25}
        >
          {/* Housing */}
          <mesh material={mats.body} position={[0, lift('housing'), explode * 0.25]} rotation={[H, 0, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.24, 0.48, 32]} />
          </mesh>
          <mesh material={mats.metal} position={[0, lift('housing'), 0.22 + explode * 0.25]}>
            <torusGeometry args={[0.24, 0.025, 12, 36]} />
          </mesh>
          <mesh position={[0, lift('housing'), 0.26 + explode * 0.25]}>
            <planeGeometry args={[0.26, 0.26]} />
            <meshBasicMaterial map={logoTex} transparent depthWrite={false} />
          </mesh>

          {/* Driver */}
          {explode > 0.05 && (
            <mesh material={mats.copper} position={[0, lift('driver'), -0.1]} rotation={[H, 0, 0]}>
              <cylinderGeometry args={[0.18, 0.18, 0.12, 24]} />
            </mesh>
          )}

          {/* Acoustic Mesh & Silicone Tip */}
          <mesh material={mats.mesh} position={[0, lift('mesh'), -0.26 - explode * 0.3]} rotation={[Math.PI, 0, 0]}>
            <circleGeometry args={[0.15, 20]} />
          </mesh>
          <mesh
            geometry={tipGeo}
            material={mats.soft}
            position={[0, lift('tip'), -0.24 - explode * 0.65]}
            rotation={[-H, 0, 0]}
            scale={0.85}
          />
        </group>
      ))}

      {/* Flexible Braided Cables + Y-Shaped Cable Splitter */}
      {upperCables.map((g, i) => (
        <mesh key={i} geometry={g} material={mats.soft} castShadow />
      ))}
      <mesh geometry={lowerCable} material={mats.soft} castShadow />
      <mesh geometry={splitterGeo} material={mats.body} position={[0, -0.88, 0]} castShadow />
      <mesh material={mats.metal} position={[0, -0.72, 0]} rotation={[H, 0, 0]}>
        <torusGeometry args={[0.11, 0.018, 10, 24]} />
      </mesh>

      {/* Three-Button Inline Remote + Microphone */}
      <group position={[0.76, 0.2, 0.15]}>
        <mesh geometry={remoteGeo} material={mats.body} castShadow />
        {([-0.14, 0, 0.14] as const).map((by) => (
          <mesh key={by} material={mats.metal} position={[0, by, 0.08]}>
            <boxGeometry args={[0.09, 0.09, 0.03]} />
          </mesh>
        ))}
        {/* Microphone Opening */}
        <mesh material={mats.mesh} position={[0, 0.22, -0.08]}>
          <cylinderGeometry args={[0.025, 0.025, 0.04, 12]} />
        </mesh>
        {explode > 0.05 && (
          <mesh material={mats.pcb} position={[explode * 0.45, lift('remote'), 0.2]}>
            <boxGeometry args={[0.12, 0.4, 0.04]} />
          </mesh>
        )}
      </group>

      {/* Gold-Plated 3.5 mm TRRS Connector */}
      <group position={[1.26, -0.96, 0]}>
        <mesh geometry={plugBodyGeo} material={mats.body} position={[0, -0.08, 0]} castShadow />
        <mesh material={mats.metal} position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.09, 0.11, 0.12, 20]} />
        </mesh>
        <mesh material={mats.goldPlug} position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.36, 20]} />
        </mesh>
        {([0.28, 0.35, 0.42] as const).map((ry) => (
          <mesh key={ry} material={mats.mesh} position={[0, ry, 0]}>
            <cylinderGeometry args={[0.047, 0.047, 0.015, 16]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
