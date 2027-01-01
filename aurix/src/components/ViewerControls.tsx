import { Expand, Layers, RotateCw, RotateCcw } from 'lucide-react'
import type { CameraPreset } from './ProductViewer'

const PRESETS: { id: CameraPreset; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
  { id: 'top', label: 'Top' },
  { id: 'bottom', label: 'Bottom' },
  { id: 'closeup', label: 'Close-up' },
]

type Props = {
  preset: CameraPreset
  onPreset: (p: CameraPreset) => void
  autoRotate: boolean
  onToggleAutoRotate: () => void
  exploded: boolean
  onToggleExplode: () => void
  onFullscreen: () => void
  showLidToggle?: boolean
  lidOpen?: boolean
  onToggleLid?: () => void
}

export default function ViewerControls({
  preset,
  onPreset,
  autoRotate,
  onToggleAutoRotate,
  exploded,
  onToggleExplode,
  onFullscreen,
  showLidToggle,
  lidOpen,
  onToggleLid,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[var(--surface)]/80 p-3 backdrop-blur">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Camera presets">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onPreset(p.id)}
            aria-pressed={preset === p.id}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              preset === p.id
                ? 'bg-[var(--accent)] text-black'
                : 'border border-white/10 text-[var(--muted)] hover:border-[var(--accent)] hover:text-white'
            }`}
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPreset('reset')}
          className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {showLidToggle && onToggleLid && (
          <button
            type="button"
            onClick={onToggleLid}
            aria-pressed={lidOpen}
            className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-white"
          >
            {lidOpen ? 'Close lid' : 'Open lid'}
          </button>
        )}
        <button
          type="button"
          onClick={onToggleAutoRotate}
          aria-pressed={autoRotate}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
            autoRotate
              ? 'bg-white/15 text-white border border-white/20'
              : 'border border-white/10 text-[var(--muted)] hover:border-[var(--accent)] hover:text-white'
          }`}
        >
          <RotateCw className="h-3.5 w-3.5" /> Auto-rotate
        </button>
        <button
          type="button"
          onClick={onToggleExplode}
          aria-pressed={exploded}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
            exploded
              ? 'bg-[var(--accent)] text-black'
              : 'border border-white/10 text-[var(--muted)] hover:border-[var(--accent)] hover:text-white'
          }`}
        >
          <Layers className="h-3.5 w-3.5" /> {exploded ? 'Assembled' : 'Exploded view'}
        </button>
        <button
          type="button"
          onClick={onFullscreen}
          aria-label="Toggle fullscreen 3D viewer"
          className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-white"
        >
          <Expand className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
