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

export default function NeckbandModel({ colorway, explode = 0, activePart }: Props) {
  const mats = useProductMaterials(colorway)
  const logoTex = useSaLogoTexture()
  const tipGeo = useMemo(() => createEarTipGeometry(), [])

  const collarGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [-1.16, -0.05, 0.52],
        [-1.32, 0.15, -0.22],
        [-0.84, 0.36, -0.88],
        [0, 0.44, -1.06],
        [0.84, 0.36, -0.88],
        [1.32, 0.15, -0.22],
        [1.16, -0.05, 0.52],
      ].map((p) => new THREE.Vector3(...p)),
    )
    return new THREE.TubeGeometry(curve, 90, 0.115, 16)
  }, [])

  const cableGeos = useMemo(() => {
    return ([-1, 1] as const).map((s) => {
      const curve = new THREE.CatmullRomCurve3(
        [
          [s * 0.94, -0.42, 1.32],
          [s * 0.72, 0.18, 1.1],
          [s * 0.48, 0.68, 0.58],
          [s * 0.34, 0.56, 0.28],
        ].map((p) => new THREE.Vector3(...p)),
      )
      return new THREE.TubeGeometry(curve, 64, 0.026, 12)
    })
  }, [])

  const moduleBodyGeo = useMemo(() => new RoundedBoxGeometry(0.3, 1.04, 0.22, 6, 0.11), [])
  const moduleCapGeo = useMemo(() => new RoundedBoxGeometry(0.31, 0.12, 0.23, 4, 0.05), [])

  const lift = (id: string) => (activePart === id ? 0.28 * explode : 0)

  return (
    <group rotation={[0.24, 0, 0]} position={[0, -0.05, 0]} scale={1.1}>
      {/* Flexible Collar + Ergonomic Neck-Contact Section */}
      <group position={[0, lift('collar'), -explode * 0.7]}>
        <mesh geometry={collarGeo} material={mats.body} castShadow receiveShadow />
        <mesh material={mats.soft} position={[0, 0.42, -1.04]} rotation={[0.1, 0, 0]}>
          <torusGeometry args={[0.42, 0.125, 16, 36, Math.PI * 0.5]} />
        </mesh>
      </group>

      {/* Left & Right Battery / Control Modules */}
      {([-1, 1] as const).map((s, idx) => (
        <group
          key={s}
          position={[s * (1.06 + explode * 0.55), -0.24 + lift(s === -1 ? 'battery' : 'board'), 0.92]}
          rotation={[-1.12, s * -0.18, s * -0.08]}
        >
          <mesh geometry={moduleBodyGeo} material={mats.body} castShadow />
          <mesh geometry={moduleCapGeo} material={mats.metal} position={[0, -0.48, 0]} />

          {s === -1 ? (
            <>
              {/* Volume + / Play / - Buttons */}
              {([-0.14, 0.04, 0.22] as const).map((by) => (
                <mesh key={by} material={mats.metal} position={[0, by, 0.11]}>
                  <boxGeometry args={[0.11, 0.09, 0.04]} />
                </mesh>
              ))}
              {/* Microphone Pinhole */}
              <mesh material={mats.mesh} position={[0, 0.36, 0.11]}>
                <cylinderGeometry args={[0.025, 0.025, 0.03, 12]} />
              </mesh>
              {/* USB-C Charging Port */}
              <mesh material={mats.mesh} position={[0.15, -0.1, 0]} rotation={[0, 0, H]}>
                <boxGeometry args={[0.16, 0.03, 0.08]} />
              </mesh>
            </>
          ) : (
            <>
              {/* SA Logo & LED on Right Module */}
              <mesh position={[0, 0.1, 0.12]}>
                <planeGeometry args={[0.24, 0.24]} />
                <meshBasicMaterial map={logoTex} transparent depthWrite={false} />
              </mesh>
              <mesh material={mats.glow} position={[0, -0.24, 0.115]}>
                <boxGeometry args={[0.14, 0.032, 0.025]} />
              </mesh>
            </>
          )}

          {/* Exploded Internal Battery / Control Board */}
          {explode > 0.05 && (
            <mesh
              material={s === -1 ? mats.metal : mats.pcb}
              position={[s * explode * 0.45, 0, 0.25]}
            >
              <boxGeometry args={[0.18, 0.65, 0.08]} />
            </mesh>
          )}

          {/* Connecting Cable */}
          <mesh
            geometry={cableGeos[idx]}
            material={mats.soft}
            position={[0, 0, 0]}
            // cables are in root space when assembled, offset gently when exploded
            visible={false}
          />
        </group>
      ))}

      {/* Connecting Cables */}
      <group position={[0, explode * 0.35 + lift('cables'), explode * 0.2]}>
        {cableGeos.map((g, i) => (
          <mesh key={i} geometry={g} material={mats.soft} castShadow />
        ))}
      </group>

      {/* Magnetic Earbuds + Exploded 10 mm Drivers */}
      {([-1, 1] as const).map((s) => (
        <group
          key={s}
          position={[s * (0.34 + explode * 0.25), 0.68 + explode * 0.5 + lift('earbuds'), 0.24 + explode * 0.45]}
          rotation={[0.2, s * -0.55, s * -0.15]}
          scale={1.05}
        >
          <mesh material={mats.body} rotation={[H, 0, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.22, 0.44, 32]} />
          </mesh>
          <mesh material={mats.metal} position={[0, 0, 0.21]}>
            <torusGeometry args={[0.22, 0.024, 12, 36]} />
          </mesh>
          <mesh position={[0, 0, 0.24]}>
            <planeGeometry args={[0.25, 0.25]} />
            <meshBasicMaterial map={logoTex} transparent depthWrite={false} />
          </mesh>
          <mesh geometry={tipGeo} material={mats.soft} position={[0, 0, -0.22]} rotation={[-H, 0, 0]} scale={0.82} />
          <mesh material={mats.mesh} position={[0, 0, -0.56]} rotation={[Math.PI, 0, 0]}>
            <circleGeometry args={[0.14, 20]} />
          </mesh>
          {explode > 0.05 && (
            <group position={[0, lift('drivers'), -0.45 - explode * 0.4]}>
              <mesh material={mats.copper} rotation={[H, 0, 0]}>
                <cylinderGeometry args={[0.18, 0.18, 0.12, 24]} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  )
}
