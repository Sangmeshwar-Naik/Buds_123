export type ProductSlug = 'buds-pro' | 'neckband-x' | 'headphones-max' | 'wired-earphones'

export type ExplodedPart = {
  id: string
  name: string
  note: string
}

export type ProductSpec = {
  label: string
  value: string
}

export type Product = {
  id: number
  slug: ProductSlug
  name: string
  category: string
  price: number
  tagline: string
  description: string
  features: { title: string; detail: string }[]
  specs: ProductSpec[]
  explodedParts: ExplodedPart[]
}

// Concept specifications for SA AUDIO. Replace with lab-tested values before commercial release.
export const products: Product[] = [
  {
    id: 1,
    slug: 'buds-pro',
    name: 'SA Buds Pro',
    category: 'True Wireless Earbuds',
    price: 8999,
    tagline: 'Precision acoustics in a pocket pebble.',
    description:
      'Dual-microphone active noise cancellation, custom 11 mm dynamic drivers, touch-sensitive stems and a wireless charging case with gold charging contacts.',
    features: [
      { title: 'Active Noise Cancellation', detail: 'Outward and inward microphones attenuate low-frequency cabin and street rumble.' },
      { title: 'Sculpted Touch Stems', detail: 'Capacitive outer plates with crisp tactile feedback for playback and listening modes.' },
      { title: 'Pocket Pebble Case', detail: 'Hinged lid, recessed magnetic wells with dual gold charging contacts, USB-C port and front LED.' },
      { title: 'Balanced Acoustic Seal', detail: 'Angled sound nozzles with soft silicone tips and metallic acoustic mesh grilles.' },
    ],
    specs: [
      { label: 'Form factor', value: 'True wireless in-ear' },
      { label: 'Driver', value: '11 mm custom dynamic' },
      { label: 'Connectivity', value: 'Bluetooth 5.3' },
      { label: 'Charging', value: 'USB-C & wireless case' },
      { label: 'Water resistance', value: 'IPX5 (concept target)' },
    ],
    explodedParts: [
      { id: 'shell', name: 'Outer shell', note: 'Glossy contoured housing with hidden microphone ports.' },
      { id: 'touch', name: 'Touch panel', note: 'Capacitive outer surface with gold trim and SA monogram.' },
      { id: 'battery', name: 'Battery', note: 'Compact coin cell seated inside the acoustic chamber.' },
      { id: 'driver', name: 'Speaker driver', note: '11 mm moving-coil transducer with copper voice coil.' },
      { id: 'mesh', name: 'Acoustic mesh', note: 'Micro-perforated metal grille protecting the driver.' },
      { id: 'pcb', name: 'Internal PCB', note: 'Main logic board for ANC processing and Bluetooth.' },
      { id: 'tip', name: 'Silicone tip', note: 'Soft medical-grade silicone seal for passive isolation.' },
    ],
  },
  {
    id: 2,
    slug: 'neckband-x',
    name: 'SA NeckBand X',
    category: 'Wireless Neckband',
    price: 2999,
    tagline: 'All-day collar ergonomics with magnetic buds.',
    description:
      'Flexible horseshoe collar with contoured neck contact, dual balanced battery and control modules, tactile playback buttons and magnetic in-ear buds.',
    features: [
      { title: 'Balanced Dual Modules', detail: 'Left module houses USB-C charging and battery; right module houses tactile volume and playback controls.' },
      { title: 'Magnetic Earbuds', detail: 'Machined earbud housings snap together neatly when resting on your collarbone.' },
      { title: 'Flexible Silicone Collar', detail: 'Memory-wire core wrapped in soft-touch silicone for stable all-day wear.' },
      { title: 'Clear Inline Mic', detail: 'Dedicated microphone port positioned cleanly on the control module.' },
    ],
    specs: [
      { label: 'Form factor', value: 'Wireless neckband' },
      { label: 'Driver', value: '10 mm dynamic' },
      { label: 'Connectivity', value: 'Bluetooth 5.3' },
      { label: 'Charging', value: 'USB-C fast charge' },
      { label: 'Controls', value: '3-button tactile module' },
    ],
    explodedParts: [
      { id: 'collar', name: 'Flexible collar', note: 'Memory-alloy spine inside a soft-touch silicone sleeve.' },
      { id: 'battery', name: 'Battery modules', note: 'Balanced left and right cells for even weight distribution.' },
      { id: 'board', name: 'Control board', note: 'Compact PCB with tactile dome switches and Bluetooth IC.' },
      { id: 'cables', name: 'Cables', note: 'Reinforced flexible leads routed to each earbud.' },
      { id: 'earbuds', name: 'Magnetic earbuds', note: 'Angled housings with rear magnets and SA monogram.' },
      { id: 'drivers', name: 'Speaker drivers', note: '10 mm drivers tuned for punchy low end and clear vocals.' },
    ],
  },
  {
    id: 3,
    slug: 'headphones-max',
    name: 'SA Headphones Max',
    category: 'Over-Ear Headphones',
    price: 14999,
    tagline: 'Studio-scale acoustics in brushed metal.',
    description:
      'Adjustable padded headband, metallic telescoping sliders, folding hinges, plush memory-foam cushions and dual large acoustic earcups with SA monograms.',
    features: [
      { title: 'Memory-Foam Cushions', detail: 'Deep oval pads contour around the ear for passive isolation and long-session comfort.' },
      { title: 'Folding Hinges & Sliders', detail: 'Metallic adjustment sliders and rotating earcup yokes fold flat for travel.' },
      { title: 'Tactile On-Cup Controls', detail: 'Dedicated power button, volume rocker, USB-C port and microphone openings.' },
      { title: '40 mm Dynamic Drivers', detail: 'Large acoustic chambers deliver wide stereo staging and controlled sub-bass.' },
    ],
    specs: [
      { label: 'Form factor', value: 'Over-ear wireless' },
      { label: 'Driver', value: '40 mm dynamic' },
      { label: 'Connectivity', value: 'Bluetooth 5.3 + USB-C audio' },
      { label: 'Controls', value: 'Volume, power & ANC button' },
      { label: 'Hinges', value: 'Dual-axis rotating & folding' },
    ],
    explodedParts: [
      { id: 'headband', name: 'Headband', note: 'Spring-steel arch wrapped in stitched cushion padding.' },
      { id: 'cushions', name: 'Ear cushions', note: 'Removable memory-foam rings with acoustic inner scrim.' },
      { id: 'shell', name: 'Outer earcup shell', note: 'Bevelled acoustic housing with metallic ring and SA monogram.' },
      { id: 'driver', name: 'Speaker driver', note: '40 mm transducer mounted to the inner baffle plate.' },
      { id: 'pcb', name: 'Internal PCB', note: 'Amplifier, ANC DSP and wireless transceiver board.' },
      { id: 'battery', name: 'Battery', note: 'High-capacity lithium pouch cell inside the left cup.' },
      { id: 'buttons', name: 'Control buttons', note: 'Tactile power, volume and USB-C port assembly.' },
    ],
  },
  {
    id: 4,
    slug: 'wired-earphones',
    name: 'SA Wired Earphones',
    category: 'Wired Audio',
    price: 1699,
    tagline: 'Zero-latency wired clarity with 3.5 mm gold plug.',
    description:
      'Ergonomic in-ear housings with SA gold monograms, flexible braided cable, Y-splitter, three-button inline remote with microphone and gold-plated 3.5 mm plug.',
    features: [
      { title: 'Gold-Plated 3.5 mm Plug', detail: 'Stepped metallic barrel with strain relief for universal wired compatibility.' },
      { title: 'Three-Button Inline Remote', detail: 'Play/pause, volume up/down and integrated MEMS microphone.' },
      { title: 'Y-Shaped Cable Splitter', detail: 'Reinforced metal collar splitting cleanly to left and right channels.' },
      { title: 'Zero Charging Needed', detail: 'Direct analogue signal path with zero wireless compression or latency.' },
    ],
    specs: [
      { label: 'Form factor', value: 'Wired in-ear' },
      { label: 'Driver', value: '10 mm dynamic' },
      { label: 'Connector', value: 'Gold-plated 3.5 mm TRRS' },
      { label: 'Remote', value: '3-button inline + mic' },
      { label: 'Cable', value: '1.2 m flexible braided' },
    ],
    explodedParts: [
      { id: 'housing', name: 'Earbud housing', note: 'Contoured metallic-trimmed shell with SA monogram.' },
      { id: 'driver', name: 'Speaker driver', note: '10 mm dynamic transducer with copper coil.' },
      { id: 'mesh', name: 'Acoustic mesh', note: 'Fine metal grille at the nozzle tip.' },
      { id: 'remote', name: 'Inline remote PCB', note: '3-button switch array and inline microphone capsule.' },
      { id: 'tip', name: 'Silicone tip', note: 'Soft angled ear tip for secure seal.' },
    ],
  },
]

export const findProductBySlug = (slug: ProductSlug) => products.find((p) => p.slug === slug) ?? products[0]
export const findProductById = (id: number) => products.find((p) => p.id === id) ?? products[0]

export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
