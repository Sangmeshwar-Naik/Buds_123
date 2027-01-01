import { colorways, type Colorway } from '../data/colorways'

type Props = {
  value: Colorway
  onChange: (c: Colorway) => void
  compact?: boolean
}

export default function ColorSelector({ value, onChange, compact = false }: Props) {
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2.5" role="radiogroup" aria-label="Colour edition">
        {colorways.map((c) => {
          const active = value.id === c.id
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${c.name} (${c.subtitle})`}
              title={`${c.name} — ${c.subtitle}`}
              onClick={() => onChange(c)}
              className={`rounded-full border-2 transition-transform ${
                compact ? 'h-6 w-6' : 'h-8 w-8'
              } ${active ? 'scale-115 border-white shadow-[0_0_12px_rgba(229,190,83,0.45)]' : 'border-white/25 hover:scale-110'}`}
              style={{
                background: `linear-gradient(135deg, ${c.body} 52%, ${c.metal} 52%)`,
              }}
            />
          )
        })}
      </div>
      {!compact && (
        <p className="text-xs text-[var(--muted)]">
          <span className="font-semibold text-white">{value.name}</span> · {value.subtitle}
        </p>
      )}
    </div>
  )
}
