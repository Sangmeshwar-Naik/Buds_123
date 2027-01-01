import saLogoUrl from '../assets/sa-logo.png'
import type { Route } from './Navbar'

export default function Footer({ onNavigate }: { onNavigate: (r: Route) => void }) {
  return (
    <footer className="border-t border-white/10 bg-[#050609] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <img src={saLogoUrl} alt="SA AUDIO" className="h-9 w-9 object-contain" />
          <div>
            <p className="text-sm font-extrabold tracking-[0.2em] text-white">SA AUDIO</p>
            <p className="text-xs text-[var(--muted)]">Sound Beyond Limits · Concept audio hardware showcase.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-5 text-sm text-[var(--muted)]">
          <button type="button" onClick={() => onNavigate('/buds-pro')} className="hover:text-[var(--accent)]">
            SA Buds Pro
          </button>
          <button type="button" onClick={() => onNavigate('/neckband-x')} className="hover:text-[var(--accent)]">
            SA NeckBand X
          </button>
          <button type="button" onClick={() => onNavigate('/headphones-max')} className="hover:text-[var(--accent)]">
            SA Headphones Max
          </button>
          <button type="button" onClick={() => onNavigate('/wired-earphones')} className="hover:text-[var(--accent)]">
            SA Wired Earphones
          </button>
        </div>

        <p className="text-xs text-[var(--muted)]">Demo store · Specifications are illustrative.</p>
      </div>
    </footer>
  )
}
