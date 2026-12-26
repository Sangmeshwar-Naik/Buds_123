export type Kind = 'stem' | 'pod' | 'gaming' | 'over' | 'neckband' | 'wired'
export type Category = 'True wireless' | 'Over-ear' | 'Gaming' | 'Neckband' | 'Wired'

export type Colorway = { id: string; name: string; body: string; accent: string }

export const colorways: Colorway[] = [
  { id: 'volt', name: 'Volt', body: '#1d2024', accent: '#c8ff35' },
  { id: 'ion', name: 'Ion', body: '#1b2740', accent: '#5ee7ff' },
  { id: 'ember', name: 'Ember', body: '#33201c', accent: '#ff8552' },
  { id: 'orchid', name: 'Orchid', body: '#2b2140', accent: '#c9a2ff' },
  { id: 'pearl', name: 'Pearl', body: '#e8e6df', accent: '#ffd27a' },
]

export type Product = {
  id: number
  name: string
  kind: Kind
  category: Category
  price: number
  tagline: string
  description: string
  features: string[]
  hours: number // total listening time, with case where there is one
  anc: boolean
  latency: number // ms, game mode
  weight: string
  driver: string
  water: string
}

// Concept specifications for a fictional brand. Replace with real, tested numbers before selling.
export const products: Product[] = [
  { id: 1, name: 'Buds Pro', kind: 'stem', category: 'True wireless', price: 8999, tagline: 'Quiet on demand.', description: 'The flagship earbud: adaptive noise cancellation, a 11 mm driver and a case that fits a coin pocket.', features: ['Adaptive noise cancellation', 'Spatial audio', 'Multipoint pairing', 'USB-C and wireless charging'], hours: 32, anc: true, latency: 60, weight: '5.1 g per bud', driver: '11 mm', water: 'IPX5' },
  { id: 2, name: 'Air', kind: 'pod', category: 'True wireless', price: 4999, tagline: 'You forget they are in.', description: 'A light everyday earbud with a balanced tune and clear calls.', features: ['Featherlight fit', 'Four-mic calls', 'Fast pairing', 'USB-C charging'], hours: 24, anc: false, latency: 90, weight: '3.8 g per bud', driver: '10 mm', water: 'IPX4' },
  { id: 3, name: 'Pulse', kind: 'gaming', category: 'Gaming', price: 6999, tagline: 'Hear the footstep first.', description: 'Low-latency earbuds with a wider stereo tune and a light ring.', features: ['40 ms game mode', 'Directional tuning', 'Dual microphones', '10-minute quick charge'], hours: 28, anc: true, latency: 40, weight: '4.9 g per bud', driver: '12 mm', water: 'IPX4' },
  { id: 4, name: 'Studio Max', kind: 'over', category: 'Over-ear', price: 14999, tagline: 'The long session.', description: 'Over-ear headphones with memory-foam cushions and a 40 mm driver.', features: ['Hybrid noise cancellation', 'Memory-foam cushions', 'Multipoint pairing', 'Wired mode'], hours: 50, anc: true, latency: 70, weight: '268 g', driver: '40 mm', water: 'None' },
  { id: 5, name: 'Loop', kind: 'neckband', category: 'Neckband', price: 2499, tagline: 'Never drops a bud.', description: 'A flexible neckband with magnetic earbuds that pause when they snap together.', features: ['Magnetic auto-pause', 'Vibration call alert', '10-minute quick charge', 'Flexible band'], hours: 40, anc: false, latency: 80, weight: '29 g', driver: '10 mm', water: 'IPX5' },
  { id: 6, name: 'Line', kind: 'wired', category: 'Wired', price: 1499, tagline: 'No battery, no wait.', description: 'Wired USB-C earphones with a braided cable and in-line microphone.', features: ['USB-C plug', 'Braided cable', 'In-line controls', 'No charging needed'], hours: 0, anc: false, latency: 5, weight: '14 g', driver: '10 mm', water: 'IPX2' },
]

export type BundleOption = { id: string; name: string; price: number; note: string }

export const bundleCovers: BundleOption[] = [
  { id: 'sleeve', name: 'Soft silicone sleeve', price: 599, note: 'Grippy matte wrap with dust plug' },
  { id: 'clip', name: 'Carabiner shell', price: 899, note: 'Clip-on armour for backpacks' },
  { id: 'knit', name: 'Woven hard case', price: 1199, note: 'Textured shell with felt lining' },
]

export const bundleTips: BundleOption[] = [
  { id: 'silicone', name: 'Silicone tips (S / M / L)', price: 399, note: 'Three spare pairs in soft silicone' },
  { id: 'foam', name: 'Memory foam tips', price: 699, note: 'Slow-rebound seal for extra isolation' },
  { id: 'wing', name: 'Sport wing tips', price: 599, note: 'Ear-hook fins for running' },
]

export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
