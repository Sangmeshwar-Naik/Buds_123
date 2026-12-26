import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { Colorway, Kind } from '../data'

/* Every product picture on the site is built here from code, so there are no image files to license. */

export type ModelMaterials = ReturnType<typeof materials>
type Mats = ModelMaterials
export function materials(c: Colorway) {
  return {
    body: new THREE.MeshPhysicalMaterial({ color: c.body, roughness: 0.22, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12 }),
    soft: new THREE.MeshStandardMaterial({ color: '#2a2d33', roughness: 0.85 }),
    metal: new THREE.MeshStandardMaterial({ color: '#c9ced6', roughness: 0.25, metalness: 1 }),
    mesh: new THREE.MeshStandardMaterial({ color: '#0c0d10', roughness: 0.6, metalness: 0.7 }),
    glow: new THREE.MeshStandardMaterial({ color: c.accent, emissive: c.accent, emissiveIntensity: 1.3, roughness: 0.4 }),
    copper: new THREE.MeshStandardMaterial({ color: '#d0894f', roughness: 0.3, metalness: 1 }),
    board: new THREE.MeshStandardMaterial({ color: '#175c43', roughness: 0.55, metalness: 0.3 }),
  }
}

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) => {
  const o = new THREE.Mesh(g, m)
  o.position.set(...p)
  o.rotation.set(...r)
  return o
}
const H = Math.PI / 2

function eartip(m: Mats) {
  const pts = [[0.2, 0], [0.36, 0.03], [0.44, 0.16], [0.4, 0.34], [0.27, 0.44], [0.17, 0.42]].map(([x, y]) => new THREE.Vector2(x, y))
  const mat = m.soft.clone()
  mat.side = THREE.DoubleSide
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 40), mat)
}

function bud(kind: 'stem' | 'pod' | 'gaming', m: Mats) {
  const g = new THREE.Group()
  const shell = mesh(new THREE.SphereGeometry(0.72, 48, 36), m.body)
  shell.scale.set(1, 1.05, 0.82)
  g.add(shell)
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.45, 32), m.body, [-0.62, 0.12, 0], [0, 0, H]))
  const tip = eartip(m)
  tip.position.set(-0.8, 0.12, 0)
  tip.rotation.z = H
  g.add(tip)
  g.add(mesh(new THREE.CircleGeometry(0.17, 24), m.mesh, [-1.23, 0.12, 0], [0, -H, 0]))
  if (kind === 'stem') {
    g.add(mesh(new THREE.CapsuleGeometry(0.21, 1.25, 8, 24), m.body, [0.2, -0.95, 0], [0, 0, 0.12]))
    g.add(mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.07, 32), m.glow, [0.3, -1.6, 0], [0, 0, 0.12]))
  }
  if (kind === 'gaming') {
    g.add(mesh(new THREE.CapsuleGeometry(0.22, 0.45, 8, 24), m.body, [0.3, -0.7, 0], [0, 0, 0.55]))
    g.add(mesh(new THREE.TorusGeometry(0.44, 0.035, 12, 6), m.glow, [0, 0, 0.6]))
  } else {
    g.add(mesh(new THREE.TorusGeometry(0.38, 0.022, 12, 48), m.glow, [0, 0, 0.575]))
  }
  g.add(mesh(new THREE.CircleGeometry(0.3, 40), m.metal, [0, 0, 0.595]))
  return g
}

export function chargingCase(m: Mats) {
  const g = new THREE.Group()
  g.add(mesh(new RoundedBoxGeometry(2.4, 1.15, 1.15, 6, 0.45), m.body, [0, -0.3, 0]))
  const hinge = new THREE.Group()
  hinge.position.set(0, 0.3, -0.5)
  hinge.add(mesh(new RoundedBoxGeometry(2.4, 0.55, 1.15, 6, 0.27), m.body, [0, 0.27, 0.5]))
  g.add(hinge)
  g.add(mesh(new THREE.SphereGeometry(0.05, 16, 12), m.glow, [0, -0.15, 0.58]))
  const engraveMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })
  const engraveMesh = mesh(new THREE.PlaneGeometry(1.5, 0.42), engraveMat, [0, -0.45, 0.585])
  engraveMesh.visible = false
  g.add(engraveMesh)
  g.userData.lid = hinge
  g.userData.engraveMesh = engraveMesh
  return g
}

export function setCaseEngraving(root: THREE.Group, text: string, color: string) {
  const target = root.userData.engraveMesh as THREE.Mesh | undefined
  if (!target) return
  const clean = text.trim().slice(0, 12)
  const mat = target.material as THREE.MeshBasicMaterial
  if (mat.map) {
    mat.map.dispose()
    mat.map = null
  }
  if (!clean) {
    target.visible = false
    return
  }
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 144
  const ctx = c.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.fillStyle = color
    ctx.font = '700 54px Archivo, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(clean, c.width / 2, c.height / 2)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.needsUpdate = true
  mat.map = tex
  mat.needsUpdate = true
  target.visible = true
}

const tube = (pts: [number, number, number][], r: number, m: THREE.Material) =>
  new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 90, r, 12), m)

function inline(m: Mats) {
  const g = new THREE.Group()
  g.add(mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.5, 32), m.body, [0, 0, 0], [H, 0, 0]))
  g.add(mesh(new THREE.TorusGeometry(0.22, 0.025, 12, 40), m.glow, [0, 0, 0.26]))
  const tip = eartip(m)
  tip.position.set(0, 0, -0.25)
  tip.rotation.x = -H
  tip.scale.setScalar(0.85)
  g.add(tip)
  return g
}

export function singleBud(c: Colorway): THREE.Group {
  const m = materials(c)
  const g = bud('stem', m)
  g.userData.mats = m
  return g
}

export function buildModel(kind: Kind, c: Colorway): THREE.Group {
  const m = materials(c)
  const root = new THREE.Group()
  root.userData.mats = m
  if (kind === 'stem' || kind === 'pod' || kind === 'gaming') {
    const a = bud(kind, m)
    a.position.set(1.05, 0.55, 0.2)
    a.rotation.set(0.1, -0.4, -0.15)
    const b = bud(kind, m)
    b.position.set(-1.05, 0.25, -0.2)
    b.rotation.set(0.1, Math.PI + 0.5, 0.15)
    const box = chargingCase(m)
    box.position.set(0, -1.55, -0.4)
    box.scale.setScalar(0.9)
    ;(box.userData.lid as THREE.Group).rotation.x = -1.7
    root.userData.budA = a
    root.userData.budB = b
    root.userData.lid = box.userData.lid
    root.userData.caseBox = box
    root.userData.engraveMesh = box.userData.engraveMesh
    root.add(a, b, box)
  } else if (kind === 'over') {
    root.add(mesh(new THREE.TorusGeometry(1.45, 0.14, 20, 64, Math.PI), m.body, [0, 0.25, 0]))
    root.add(mesh(new THREE.TorusGeometry(1.45, 0.17, 20, 48, 1.3), m.soft, [0, 0.21, 0], [0, 0, H - 0.65]))
    for (const s of [-1, 1]) {
      const cup = new THREE.Group()
      cup.add(mesh(new THREE.CapsuleGeometry(0.62, 0.35, 10, 40), m.body))
      cup.children[0].scale.set(0.62, 1, 1)
      const pad = mesh(new THREE.TorusGeometry(0.5, 0.22, 20, 48), m.soft, [-s * 0.4, 0, 0], [0, H, 0])
      pad.scale.set(1, 1.3, 1)
      cup.add(pad)
      cup.add(mesh(new THREE.TorusGeometry(0.34, 0.03, 12, 48), m.glow, [s * 0.4, 0, 0], [0, H, 0]))
      cup.position.set(s * 1.4, -0.45, 0)
      cup.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 16), m.metal, [s * 0.05, 0.7, 0]))
      root.add(cup)
    }
    root.rotation.y = -0.45
  } else if (kind === 'neckband') {
    root.add(tube([[-1.3, -0.3, 0.8], [-1.4, 0.3, -0.2], [-0.8, 0.8, -1], [0, 0.95, -1.15], [0.8, 0.8, -1], [1.4, 0.3, -0.2], [1.3, -0.3, 0.8]], 0.14, m.body))
    for (const s of [-1, 1]) {
      root.add(mesh(new THREE.CapsuleGeometry(0.2, 0.7, 8, 24), m.body, [s * 1.3, -0.45, 0.9], [-0.9, 0, 0]))
      root.add(tube([[s * 1.3, -0.65, 1.15], [s * 1.2, -1.4, 1.1], [s * 0.55, -1.55, 0.9], [s * 0.42, -0.85, 0.9]], 0.035, m.soft))
      const e = inline(m)
      e.position.set(s * 0.42, -0.7, 0.9)
      e.rotation.y = s * -0.4
      root.add(e)
    }
    root.position.y = 0.3
  } else {
    for (const s of [-1, 1]) {
      const e = inline(m)
      e.position.set(s * 0.75, 1.1, 0)
      e.rotation.y = s * -0.5
      e.scale.setScalar(1.25)
      root.add(e)
      root.add(tube([[s * 0.75, 0.8, 0], [s * 0.85, 0, 0.2], [s * 0.15, -0.55, 0], [0, -0.9, 0]], 0.035, m.soft))
    }
    root.add(tube([[0, -0.9, 0], [0.2, -1.4, 0.2], [1, -1.6, 0], [1.3, -1.2, 0]], 0.045, m.soft))
    root.add(mesh(new THREE.CapsuleGeometry(0.11, 0.38, 8, 20), m.body, [0, -0.9, 0]))
    root.add(mesh(new RoundedBoxGeometry(0.3, 0.45, 0.2, 4, 0.08), m.body, [1.3, -1.05, 0]))
    root.add(mesh(new THREE.BoxGeometry(0.17, 0.25, 0.07), m.metal, [1.3, -0.72, 0]))
  }
  return root
}

export type Part = { id: string; name: string; note: string; object: THREE.Object3D; home: number; spread: number }

/** One earbud split into its layers, used by the exploded view. */
export function explodedBud(c: Colorway) {
  const m = materials(c)
  const root = new THREE.Group()
  const parts: Part[] = []
  const add = (id: string, name: string, note: string, object: THREE.Object3D, home: number, spread: number) => {
    object.position.x = home
    root.add(object)
    parts.push({ id, name, note, object, home, spread })
  }
  const wrap = (...o: THREE.Object3D[]) => new THREE.Group().add(...o)

  const tip = eartip(m)
  tip.rotation.z = H
  add('tip', 'Silicone tip', 'Seals the ear canal so bass stays in and noise stays out.', wrap(tip), -0.75, -3)
  add('grille', 'Acoustic mesh', 'Keeps dust out while sound passes through.', wrap(
    mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.25, 32), m.body, [0, 0, 0], [0, 0, H]),
    mesh(new THREE.CircleGeometry(0.22, 32), m.mesh, [-0.14, 0, 0], [0, -H, 0])), -0.55, -1.95)
  add('driver', '11 mm driver', 'The moving cone that turns the signal into sound.', wrap(
    mesh(new THREE.ConeGeometry(0.55, 0.24, 48, 1, true), m.metal, [0, 0, 0], [0, 0, -H]),
    mesh(new THREE.TorusGeometry(0.55, 0.05, 12, 48), m.copper, [0.12, 0, 0], [0, H, 0]),
    mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 32), m.copper, [0.2, 0, 0], [0, 0, H])), -0.25, -0.85)
  const chips = [[0.25, 0.2], [-0.2, -0.15], [0.05, -0.3]].map(([y, z]) => mesh(new THREE.BoxGeometry(0.07, 0.18, 0.18), m.mesh, [0.07, y, z]))
  add('board', 'Sound processor', 'Runs noise cancellation and the equaliser.', wrap(
    mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.07, 40), m.board, [0, 0, 0], [0, 0, H]), ...chips), 0, 0.3)
  add('battery', 'Coin cell', 'Stores power for a single listening session.', wrap(
    mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.22, 40), m.metal, [0, 0, 0], [0, 0, H]),
    mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 40), m.copper, [0.12, 0, 0], [0, H, 0])), 0.2, 1.4)
  const back = mesh(new THREE.SphereGeometry(0.72, 48, 36, 0, Math.PI * 2, 0, H), m.body, [0, 0, 0], [0, 0, -H])
  ;(back.material as THREE.Material).side = THREE.DoubleSide
  add('shell', 'Outer shell', 'Glossy housing with the microphones hidden in it.', wrap(back), 0.3, 2.45)
  add('touch', 'Touch plate', 'Tap to play, hold to switch listening mode.', wrap(
    mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 40), m.metal, [0, 0, 0], [0, 0, H]),
    mesh(new THREE.TorusGeometry(0.42, 0.03, 12, 48), m.glow, [0, 0, 0], [0, H, 0])), 1.03, 3.45)
  return { root, parts }
}

export function makeStage(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  pmrem.dispose()
  const key = new THREE.DirectionalLight('#ffffff', 1.6)
  key.position.set(3, 4, 5)
  const rim = new THREE.DirectionalLight('#8fa8ff', 2)
  rim.position.set(-5, 1, -3)
  scene.add(key, rim)
  return scene
}

export function disposeObject(o: THREE.Object3D) {
  o.traverse((c) => {
    if (c instanceof THREE.Mesh) {
      c.geometry.dispose()
      ;(c.material as THREE.Material).dispose()
    }
  })
}
