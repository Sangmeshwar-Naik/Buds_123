export type Colorway = {
  id: string
  name: string
  subtitle: string
  body: string
  metal: string
  accent: string
  roughness: number
  metalness: number
}

export const colorways: Colorway[] = [
  {
    id: 'obsidian',
    name: 'Obsidian Black',
    subtitle: 'Black with champagne gold',
    body: '#121418',
    metal: '#d4af37',
    accent: '#e5be53',
    roughness: 0.24,
    metalness: 0.35,
  },
  {
    id: 'pearl',
    name: 'Pearl White',
    subtitle: 'White with champagne gold',
    body: '#ede8de',
    metal: '#d4af37',
    accent: '#d4af37',
    roughness: 0.16,
    metalness: 0.18,
  },
  {
    id: 'cobalt',
    name: 'Cobalt Blue',
    subtitle: 'Blue with metallic silver',
    body: '#142f6b',
    metal: '#cfd6e0',
    accent: '#6bbaff',
    roughness: 0.22,
    metalness: 0.38,
  },
  {
    id: 'forest',
    name: 'Forest Green',
    subtitle: 'Green with gold',
    body: '#103b28',
    metal: '#d4af37',
    accent: '#d4af37',
    roughness: 0.24,
    metalness: 0.32,
  },
  {
    id: 'crimson',
    name: 'Crimson Red',
    subtitle: 'Red with rose gold',
    body: '#5e141f',
    metal: '#d99b8c',
    accent: '#e8a898',
    roughness: 0.22,
    metalness: 0.34,
  },
  {
    id: 'purple',
    name: 'Midnight Purple',
    subtitle: 'Purple with silver',
    body: '#2c194d',
    metal: '#cfd6e0',
    accent: '#bfa6ff',
    roughness: 0.22,
    metalness: 0.36,
  },
]

export const findColorway = (id: string) => colorways.find((c) => c.id === id) ?? colorways[0]
