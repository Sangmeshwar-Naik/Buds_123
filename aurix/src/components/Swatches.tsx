import { colorways, type Colorway } from '../data'

export default function Swatches({ value, onChange }: { value: Colorway; onChange: (c: Colorway) => void }) {
  return (
    <div className="swatches" role="radiogroup" aria-label="Colour">
      {colorways.map((c) => (
        <button key={c.id} role="radio" aria-checked={value.id === c.id} aria-label={c.name} title={c.name}
          style={{ ['--a' as string]: c.accent, ['--b' as string]: c.body }} onClick={() => onChange(c)} />
      ))}
      <span>{value.name}</span>
    </div>
  )
}
