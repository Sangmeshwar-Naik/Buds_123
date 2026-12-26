import * as THREE from 'three'
import type { Colorway, Kind } from '../data'
import { buildModel, disposeObject, makeStage } from './models'

/* Renders each model once to a PNG, so a grid of products costs one WebGL context, not six. */
const cache = new Map<string, string>()
let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene
let failed = false
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)

export function thumb(kind: Kind, c: Colorway): string {
  const key = kind + c.id
  const hit = cache.get(key)
  if (hit) return hit
  if (failed) return ''
  try {
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
      renderer.setSize(640, 640)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      scene = makeStage(renderer)
    }
    const model = buildModel(kind, c)
    scene.add(model)
    const sphere = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere())
    camera.position.set(sphere.center.x, sphere.center.y + 1, sphere.center.z + sphere.radius * 3.65)
    camera.lookAt(sphere.center)
    renderer.render(scene, camera)
    const url = renderer.domElement.toDataURL('image/png')
    scene.remove(model)
    disposeObject(model)
    cache.set(key, url)
    return url
  } catch {
    failed = true
    return ''
  }
}
