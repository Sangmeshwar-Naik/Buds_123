import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useTexture } from '@react-three/drei'
import saLogoUrl from '../assets/sa-logo.png'
import type { Colorway } from '../data/colorways'

export function useSaLogoTexture() {
  const tex = useTexture(saLogoUrl)
  useEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    tex.needsUpdate = true
  }, [tex])
  return tex
}

export function useProductMaterials(colorway: Colorway) {
  const mats = useMemo(
    () => ({
      body: new THREE.MeshPhysicalMaterial({
        color: colorway.body,
        roughness: colorway.roughness,
        metalness: colorway.metalness,
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
      }),
      metal: new THREE.MeshStandardMaterial({
        color: colorway.metal,
        roughness: 0.22,
        metalness: 0.94,
      }),
      soft: new THREE.MeshStandardMaterial({
        color: '#1e2026',
        roughness: 0.88,
        metalness: 0.04,
      }),
      mesh: new THREE.MeshStandardMaterial({
        color: '#0b0c10',
        roughness: 0.55,
        metalness: 0.72,
      }),
      glow: new THREE.MeshStandardMaterial({
        color: colorway.accent,
        emissive: colorway.accent,
        emissiveIntensity: 1.4,
        roughness: 0.35,
      }),
      copper: new THREE.MeshStandardMaterial({
        color: '#cf874c',
        roughness: 0.28,
        metalness: 0.95,
      }),
      pcb: new THREE.MeshStandardMaterial({
        color: '#14523c',
        roughness: 0.5,
        metalness: 0.35,
      }),
      goldPlug: new THREE.MeshStandardMaterial({
        color: '#e0b84c',
        roughness: 0.18,
        metalness: 0.98,
      }),
    }),
    [],
  )

  useEffect(() => {
    mats.body.color.set(colorway.body)
    mats.body.roughness = colorway.roughness
    mats.body.metalness = colorway.metalness
    mats.metal.color.set(colorway.metal)
    mats.glow.color.set(colorway.accent)
    mats.glow.emissive.set(colorway.accent)
  }, [mats, colorway])

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose())
    }
  }, [mats])

  return mats
}

export function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

export function createEarTipGeometry() {
  const pts = [
    [0.18, 0],
    [0.34, 0.03],
    [0.42, 0.15],
    [0.38, 0.32],
    [0.25, 0.42],
    [0.16, 0.4],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  return new THREE.LatheGeometry(pts, 40)
}
