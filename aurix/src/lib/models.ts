import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { Colorway, Kind } from '../data'

/* Every product picture on the site is built here from code, so there are no image files to license. */

export type ModelMaterials = ReturnType<typeof materials>
type Mats = ModelMaterials
export function materials(c: Colorway) {
  return {
    body: new THREE.MeshPhysicalMaterial({ color: c.body, roughness: 0.22, metalness: 0.38, clearcoat: 1, clearcoatRoughness: 0.12 }),
    soft: new THREE.MeshStandardMaterial({ color: '#22252c', roughness: 0.85 }),
    metal: new THREE.MeshStandardMaterial({ color: '#d4a73c', roughness: 0.24, metalness: 0.92 }),
    mesh: new THREE.MeshStandardMaterial({ color: '#0c0d10', roughness: 0.6, metalness: 0.7 }),
    glow: new THREE.MeshStandardMaterial({ color: c.accent, emissive: c.accent, emissiveIntensity: 1.35, roughness: 0.35 }),
    gold: new THREE.MeshStandardMaterial({ color: '#e5bc53', emissive: '#5a3f09', emissiveIntensity: 0.25, roughness: 0.25, metalness: 0.95 }),
    copper: new THREE.MeshStandardMaterial({ color: '#d0894f', roughness: 0.3, metalness: 1 }),
    board: new THREE.MeshStandardMaterial({ color: '#175c43', roughness: 0.55, metalness: 0.3 }),
  }
}

let cachedLogoTex: THREE.CanvasTexture | null = null
function saLogoTex() {
  if (cachedLogoTex) return cachedLogoTex
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256)
    const grad = ctx.createLinearGradient(32, 32, 224, 224)
    grad.addColorStop(0, '#f8e396')
    grad.addColorStop(0.5, '#d4a73c')
    grad.addColorStop(1, '#a67c22')
    ctx.strokeStyle = grad
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 18
    ctx.beginPath()
    ctx.moveTo(148, 56)
    ctx.bezierCurveTo(106, 40, 68, 62, 68, 92)
    ctx.bezierCurveTo(68, 126, 152, 134, 152, 174)
    ctx.bezierCurveTo(152, 206, 98, 214, 64, 192)
    ctx.stroke()
    ctx.lineWidth = 16
    ctx.beginPath()
    ctx.moveTo(88, 196)
    ctx.lineTo(136, 58)
    ctx.lineTo(186, 196)
    ctx.moveTo(104, 152)
    ctx.lineTo(168, 152)
    ctx.stroke()
  }
  cachedLogoTex = new THREE.CanvasTexture(c)
  cachedLogoTex.needsUpdate = true
  return cachedLogoTex
}

function logoBadge(size: number, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) {
  const mat = new THREE.MeshBasicMaterial({ map: saLogoTex(), transparent: true, depthWrite: false })
  return mesh(new THREE.PlaneGeometry(size, size), mat, p, r)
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

function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2, y = -h / 2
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

function bud(kind: 'stem' | 'pod' | 'gaming', m: Mats) {
  const g = new THREE.Group()

  // Compact ergonomic acoustic chamber angled toward the ear canal
  const bulb = mesh(new THREE.SphereGeometry(0.56, 48, 36), m.body, [-0.14, 0.06, -0.06])
  bulb.scale.set(0.92, 1.05, 0.88)
  g.add(bulb)

  // Angled oval sound nozzle + silicone ear tip + acoustic mesh
  const nozzle = mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.42, 32), m.body, [-0.62, 0.12, -0.1], [0, 0, H - 0.15])
  g.add(nozzle)
  const tip = eartip(m)
  tip.position.set(-0.78, 0.15, -0.1)
  tip.rotation.z = H - 0.15
  tip.scale.setScalar(0.95)
  g.add(tip)
  g.add(mesh(new THREE.CircleGeometry(0.16, 24), m.mesh, [-1.18, 0.21, -0.1], [0, -H, 0]))

  if (kind === 'stem') {
    // Sleek bevelled teardrop/capsule stem with flat outer touch face
    const stemGroup = new THREE.Group()
    stemGroup.position.set(0.12, -0.52, 0.18)
    stemGroup.rotation.set(0.06, 0.12, 0.14)

    const stemGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.36, 1.38, 0.18), {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 5,
    })
    stemGeo.center()
    stemGroup.add(mesh(stemGeo, m.body))

    const trimGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.3, 1.24, 0.15), {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    })
    trimGeo.center()
    stemGroup.add(mesh(trimGeo, m.gold, [0, 0, 0.18]))

    const faceGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.24, 1.18, 0.12), { depth: 0.02, bevelEnabled: false })
    faceGeo.center()
    stemGroup.add(mesh(faceGeo, m.body, [0, 0, 0.195]))

    // SA logo at top of stem + glowing LED slit at bottom (guaranteed flush on outer face)
    stemGroup.add(logoBadge(0.28, [0, 0.34, 0.215]))
    stemGroup.add(mesh(new RoundedBoxGeometry(0.055, 0.2, 0.025, 2, 0.012), m.glow, [0, -0.42, 0.21]))
    g.add(stemGroup)
  } else if (kind === 'gaming') {
    g.add(mesh(new THREE.CapsuleGeometry(0.2, 0.5, 8, 24), m.body, [0.22, -0.62, 0.06], [0, 0, 0.5]))
    g.add(mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 6), m.glow, [0, 0.04, 0.42]))
    g.add(logoBadge(0.36, [0, 0.04, 0.45]))
  } else {
    g.add(mesh(new THREE.TorusGeometry(0.36, 0.025, 12, 48), m.gold, [0, 0.04, 0.39]))
    g.add(logoBadge(0.36, [0, 0.04, 0.42]))
  }
  return g
}

export function chargingCase(m: Mats) {
  const g = new THREE.Group()

  // Real-life smooth rounded pebble lower body (AirPods/Buds Pro proportions)
  g.add(mesh(new RoundedBoxGeometry(2.5, 1.2, 1.25, 10, 0.52), m.body, [0, -0.32, 0]))

  // Chamfered metallic gold split lip
  g.add(mesh(new RoundedBoxGeometry(2.52, 0.055, 1.26, 6, 0.025), m.gold, [0, 0.25, 0]))

  // Dark inner tray + sculpted earbud pockets
  g.add(mesh(new RoundedBoxGeometry(2.36, 0.14, 1.12, 6, 0.45), m.mesh, [0, 0.22, 0]))
  for (const sx of [-0.52, 0.52]) {
    const well = mesh(new THREE.SphereGeometry(0.4, 24, 16), m.mesh, [sx, 0.24, 0.02])
    well.scale.set(0.95, 0.35, 0.85)
    g.add(well)
  }

  // Sculpted rounded hinged lid
  const hinge = new THREE.Group()
  hinge.position.set(0, 0.28, -0.625)
  hinge.add(mesh(new RoundedBoxGeometry(2.5, 0.62, 1.25, 10, 0.3), m.body, [0, 0.28, 0.625]))
  for (const sx of [-0.52, 0.52]) {
    const domeWell = mesh(new THREE.SphereGeometry(0.4, 24, 16), m.mesh, [sx, 0.06, 0.625])
    domeWell.scale.set(0.95, 0.3, 0.82)
    hinge.add(domeWell)
  }
  g.add(hinge)

  // Front SA monogram, glowing pill LED bar, and engraving plate (in front of z=0.625)
  g.add(logoBadge(0.48, [0, -0.16, 0.645]))
  g.add(mesh(new RoundedBoxGeometry(0.32, 0.045, 0.03, 4, 0.02), m.glow, [0, -0.46, 0.64]))
  const engraveMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })
  const engraveMesh = mesh(new THREE.PlaneGeometry(1.5, 0.32), engraveMat, [0, -0.68, 0.645])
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
  g.add(mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.48, 32), m.body, [0, 0, 0], [H, 0, 0]))
  g.add(mesh(new THREE.TorusGeometry(0.24, 0.025, 12, 40), m.gold, [0, 0, 0.22]))
  g.add(mesh(new THREE.CircleGeometry(0.22, 32), m.body, [0, 0, 0.245]))
  g.add(logoBadge(0.26, [0, 0, 0.26]))
  const tip = eartip(m)
  tip.position.set(0, 0, -0.24)
  tip.rotation.x = -H
  tip.scale.setScalar(0.85)
  g.add(tip)
  g.add(mesh(new THREE.CircleGeometry(0.14, 20), m.mesh, [0, 0, -0.6], [Math.PI, 0, 0]))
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
    a.position.set(0.95, 0.66, 0.16)
    a.rotation.set(0.14, -0.42, -0.1)
    const b = bud(kind, m)
    b.position.set(-0.95, 0.46, -0.16)
    b.rotation.set(0.14, Math.PI + 0.42, 0.1)
    const box = chargingCase(m)
    box.position.set(0, -1.25, -0.25)
    box.scale.setScalar(0.92)
    ;(box.userData.lid as THREE.Group).rotation.x = -1.75
    root.userData.budA = a
    root.userData.budB = b
    root.userData.lid = box.userData.lid
    root.userData.caseBox = box
    root.userData.engraveMesh = box.userData.engraveMesh
    root.add(a, b, box)
  } else if (kind === 'over') {
    // Wide, flat-profile padded arch headband
    const band = tube(
      [[-1.32, 0.3, 0], [-1.22, 1.08, 0], [-0.68, 1.56, 0], [0, 1.7, 0], [0.68, 1.56, 0], [1.22, 1.08, 0], [1.32, 0.3, 0]],
      0.13,
      m.body,
    )
    band.scale.set(1, 1, 2.2)
    root.add(band)
    const cushion = tube(
      [[-0.94, 1.32, 0], [-0.5, 1.52, 0], [0, 1.58, 0], [0.5, 1.52, 0], [0.94, 1.32, 0]],
      0.12,
      m.soft,
    )
    cushion.scale.set(1, 1, 1.75)
    root.add(cushion)

    for (const s of [-1, 1]) {
      // Brushed gold slider collar + curved yoke arm
      root.add(mesh(new RoundedBoxGeometry(0.22, 0.34, 0.44, 4, 0.06), m.gold, [s * 1.32, 0.32, 0]))
      root.add(tube([[s * 1.32, 0.16, 0], [s * 1.4, -0.18, -0.18], [s * 1.36, -0.58, -0.22]], 0.055, m.gold))

      const cup = new THREE.Group()
      // Perfectly symmetrical oval over-ear shell + outward-tapered bevelled cap on BOTH sides
      const shell = mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.32, 48), m.body, [0, 0, 0], [0, 0, H])
      shell.scale.set(1.24, 1, 1)
      cup.add(shell)
      const cap = mesh(new THREE.CylinderGeometry(0.54, 0.66, 0.1, 48), m.body, [s * 0.18, 0, 0], [0, 0, -s * H])
      cap.scale.set(1.24, 1, 1)
      cup.add(cap)

      // Thick plush memory-foam ear cushion + inner acoustic scrim
      const pad = mesh(new THREE.TorusGeometry(0.55, 0.22, 24, 48), m.soft, [-s * 0.2, 0, 0], [0, H, 0])
      pad.scale.set(1, 1.26, 1)
      cup.add(pad)
      const scrim = mesh(new THREE.CircleGeometry(0.46, 36), m.mesh, [-s * 0.22, 0, 0], [0, -s * H, 0])
      scrim.scale.set(1, 1.24, 1)
      cup.add(scrim)

      // Glowing gold halo ring + SA monogram identically placed on BOTH left and right earcups
      const goldRing = mesh(new THREE.TorusGeometry(0.58, 0.036, 14, 48), m.gold, [s * 0.19, 0, 0], [0, H, 0])
      goldRing.scale.set(1, 1.24, 1)
      cup.add(goldRing)
      const glowRing = mesh(new THREE.TorusGeometry(0.53, 0.02, 12, 48), m.glow, [s * 0.21, 0, 0], [0, H, 0])
      glowRing.scale.set(1, 1.24, 1)
      cup.add(glowRing)
      cup.add(logoBadge(0.52, [s * 0.255, 0, 0], [0, s * H, 0]))

      // Tilt earcups inward naturally so pads face each other
      cup.position.set(s * 1.18, -0.62, 0)
      cup.rotation.z = -s * 0.16
      root.add(cup)
    }
    root.position.y = 0.05
    root.scale.setScalar(1.06)
    root.rotation.y = -0.45
  } else if (kind === 'neckband') {
    // Sleek resting horseshoe collar tilted slightly toward the viewer
    root.add(tube([[-1.18, -0.05, 0.52], [-1.32, 0.15, -0.22], [-0.84, 0.36, -0.88], [0, 0.44, -1.06], [0.84, 0.36, -0.88], [1.32, 0.15, -0.22], [1.18, -0.05, 0.52]], 0.12, m.body))
    for (const s of [-1, 1]) {
      // Streamlined forward-resting battery/control pods
      const pod = new THREE.Group()
      pod.position.set(s * 1.06, -0.24, 0.92)
      pod.rotation.set(-1.12, s * -0.18, s * -0.08)
      pod.add(mesh(new RoundedBoxGeometry(0.3, 1.04, 0.22, 6, 0.11), m.body))
      pod.add(mesh(new RoundedBoxGeometry(0.31, 0.12, 0.23, 4, 0.05), m.gold, [0, -0.48, 0]))
      if (s === -1) {
        for (const by of [-0.14, 0.04, 0.22]) {
          pod.add(mesh(new RoundedBoxGeometry(0.11, 0.09, 0.05, 2, 0.02), m.gold, [0, by, 0.11]))
        }
      } else {
        pod.add(logoBadge(0.24, [0, 0.08, 0.135]))
        pod.add(mesh(new RoundedBoxGeometry(0.14, 0.032, 0.03, 2, 0.01), m.glow, [0, -0.24, 0.125]))
      }
      root.add(pod)

      // Graceful upward-arching cables to magnetic earbuds suspended above the collar
      root.add(tube([[s * 0.94, -0.42, 1.32], [s * 0.72, 0.18, 1.1], [s * 0.48, 0.68, 0.58], [s * 0.36, 0.56, 0.28]], 0.028, m.soft))
      const e = inline(m)
      e.position.set(s * 0.36, 0.68, 0.24)
      e.rotation.set(0.2, s * -0.55, s * -0.15)
      e.scale.setScalar(1.05)
      root.add(e)
    }
    root.rotation.x = 0.22
    root.position.y = -0.05
    root.scale.setScalar(1.12)
  } else {
    for (const s of [-1, 1]) {
      const e = inline(m)
      e.position.set(s * 0.72, 1.08, 0)
      e.rotation.y = s * -0.45
      e.scale.setScalar(1.25)
      root.add(e)
      root.add(tube([[s * 0.72, 0.78, 0], [s * 0.82, 0, 0.18], [s * 0.16, -0.52, 0], [0, -0.88, 0]], 0.036, m.soft))
    }
    root.add(tube([[0, -0.88, 0], [0.22, -1.38, 0.18], [0.95, -1.56, 0], [1.26, -1.16, 0]], 0.044, m.soft))
    // In-line mic/remote + Y-split + gold-accented USB-C plug
    root.add(mesh(new RoundedBoxGeometry(0.22, 0.5, 0.16, 4, 0.06), m.body, [0.76, 0.18, 0.15]))
    root.add(mesh(new THREE.BoxGeometry(0.08, 0.24, 0.04), m.gold, [0.76, 0.18, 0.23]))
    root.add(mesh(new THREE.CapsuleGeometry(0.11, 0.36, 8, 20), m.body, [0, -0.88, 0]))
    root.add(mesh(new RoundedBoxGeometry(0.3, 0.45, 0.2, 4, 0.08), m.body, [1.26, -1.02, 0]))
    root.add(mesh(new THREE.BoxGeometry(0.17, 0.25, 0.07), m.gold, [1.26, -0.7, 0]))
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
  const key = new THREE.DirectionalLight('#fff8eb', 1.8)
  key.position.set(3, 5, 5)
  const rim = new THREE.DirectionalLight('#9ab4ff', 2.0)
  rim.position.set(-5, 2, -4)
  const fill = new THREE.DirectionalLight('#ffdca8', 0.75)
  fill.position.set(0, -4, 3)
  scene.add(key, rim, fill)
  return scene
}

export function disposeObject(o: THREE.Object3D) {
  o.traverse((c) => {
    if (c instanceof THREE.Mesh) {
      c.geometry.dispose()
      const mat = c.material as THREE.MeshBasicMaterial
      if (mat.map && mat.map !== cachedLogoTex) mat.map.dispose()
      mat.dispose()
    }
  })
}
