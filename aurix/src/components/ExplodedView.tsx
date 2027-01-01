import type { ExplodedPart } from '../data/products'

type Props = {
  parts: ExplodedPart[]
  explode: number
  onExplodeChange: (v: number) => void
  activePart: string | null
  onSelectPart: (id: string) => void
}

export default function ExplodedView({ parts, explode, onExplodeChange, activePart, onSelectPart }: Props) {
  const current = parts.find((p) => p.id === activePart) ?? parts[0]

  return (
    <div className="rounded-2xl border border-white/10 bg-[var(--surface)]/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--accent)]">Exploded Architecture</h3>
          <p className="text-xs text-[var(--muted)]">Separate internal layers and inspect each component.</p>
        </div>
        <button
          type="button"
          onClick={() => onExplodeChange(explode > 0.5 ? 0 : 1)}
          className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:border-[var(--accent)]"
        >
          {explode > 0.5 ? 'Assemble' : 'Explode all'}
        </button>
      </div>

      <label className="mt-4 flex items-center gap-3 text-xs text-[var(--muted)]">
        <span>Assembled</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={explode}
          onChange={(e) => onExplodeChange(+e.target.value)}
          aria-label="Exploded view separation"
          className="flex-1 accent-[var(--accent)]"
        />
        <span>Exploded</span>
      </label>

      <div className="mt-4 flex flex-wrap gap-2">
        {parts.map((part) => (
          <button
            key={part.id}
            type="button"
            aria-pressed={activePart === part.id}
            onClick={() => {
              onSelectPart(part.id)
              if (explode < 0.6) onExplodeChange(0.85)
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              activePart === part.id
                ? 'bg-[var(--accent)] text-black'
                : 'border border-white/10 text-[var(--muted)] hover:border-[var(--accent)] hover:text-white'
            }`}
          >
            {part.name}
          </button>
        ))}
      </div>

      {current && (
        <p className="mt-3 text-sm text-[var(--text)]" aria-live="polite">
          <span className="font-semibold text-[var(--accent)]">{current.name}:</span> {current.note}
        </p>
      )}
    </div>
  )
}
