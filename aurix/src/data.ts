export type Kind = 'stem' | 'pod' | 'gaming' | 'over' | 'neckband' | 'wired'
export type Category = 'True wireless' | 'Over-ear' | 'Gaming' | 'Neckband' | 'Wired'

export type Colorway = { id: string; name: string; body: string; accent: string }

export const colorways: Colorway[] = [
  { id: 'obsidian', name: 'Obsidian Black', body: '#14161a', accent: '#e5b94c' },
  { id: 'pearl', name: 'Pearl White', body: '#ebe6dc', accent: '#d4a243' },
  { id: 'forest', name: 'Forest Green', body: '#103b28', accent: '#4de38a' },
  { id: 'cobalt', name: 'Cobalt Blue', body: '#132b5e', accent: '#5eb8ff' },
  { id: 'crimson', name: 'Crimson Red', body: '#59131d', accent: '#ff6b7a' },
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
  { id: 1, name: 'SA Buds Pro', kind: 'stem', category: 'True wireless', price: 8999, tagline: 'Quiet on demand.', description: 'Flagship true wireless earbuds with Active Noise Cancellation, Hi-Fi sound, 48H playtime and Bluetooth 5.3.', features: ['Active Noise Cancellation', 'Hi-Fi Sound (11 mm)', '48H total playtime', 'IPX5 water resistant · Bluetooth 5.3'], hours: 48, anc: true, latency: 55, weight: '5.1 g per bud', driver: '11 mm', water: 'IPX5' },
  { id: 2, name: 'SA Air', kind: 'pod', category: 'True wireless', price: 4999, tagline: 'You forget they are in.', description: 'A light everyday earbud with a balanced tune, clear calls and gold trim.', features: ['Featherlight fit', 'Four-mic calls', 'Bluetooth 5.3 fast pairing', 'USB-C charging'], hours: 32, anc: false, latency: 85, weight: '3.8 g per bud', driver: '10 mm', water: 'IPX4' },
  { id: 3, name: 'SA Pulse', kind: 'gaming', category: 'Gaming', price: 6999, tagline: 'Hear the footstep first.', description: 'Low-latency gaming earbuds with a wider stereo tune and luminous accent ring.', features: ['40 ms game mode', 'Directional tuning', 'Dual microphones', '10-minute quick charge'], hours: 36, anc: true, latency: 40, weight: '4.9 g per bud', driver: '12 mm', water: 'IPX4' },
  { id: 4, name: 'SA Headphones Max', kind: 'over', category: 'Over-ear', price: 14999, tagline: 'The long session.', description: 'Wireless over-ear headphones with Active Noise Cancellation, 40 mm dynamic drivers and up to 60 hours playtime.', features: ['Active Noise Cancellation (ANC)', '40 mm dynamic drivers', 'Up to 60 hours playtime', 'Bluetooth 5.3 low latency'], hours: 60, anc: true, latency: 65, weight: '268 g', driver: '40 mm', water: 'None' },
  { id: 5, name: 'SA NeckBand X', kind: 'neckband', category: 'Neckband', price: 2499, tagline: 'Never drops a bud.', description: 'Wireless neckband earphones with Active Noise Cancellation, up to 60H playtime and low-latency gaming mode.', features: ['Active Noise Cancellation', 'Up to 60 hours playtime', 'Bluetooth 5.3 · Low latency', 'IPX5 water resistant'], hours: 60, anc: true, latency: 50, weight: '29 g', driver: '10 mm', water: 'IPX5' },
  { id: 6, name: 'SA Line', kind: 'wired', category: 'Wired', price: 1499, tagline: 'No battery, no wait.', description: 'Wired USB-C earphones with a braided cable and in-line microphone.', features: ['USB-C plug', 'Braided cable', 'In-line controls', 'No charging needed'], hours: 0, anc: false, latency: 5, weight: '14 g', driver: '10 mm', water: 'IPX2' },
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
