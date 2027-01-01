export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sa-gold" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8e396" />
          <stop offset="50%" stopColor="#d4a73c" />
          <stop offset="100%" stopColor="#9e741f" />
        </linearGradient>
      </defs>
      <path
        d="M36 14c-6-4-17-2-19 6-2 7 5 10 12 13 7 3 12 6 10 13-2 7-13 9-21 4"
        stroke="url(#sa-gold)"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M22 49L34 15l12 34M26 38h16"
        stroke="url(#sa-gold)"
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function BrandLogo() {
  return (
    <span className="sa-brand">
      <LogoMark size={30} />
      <span>SA AUDIO</span>
    </span>
  )
}
