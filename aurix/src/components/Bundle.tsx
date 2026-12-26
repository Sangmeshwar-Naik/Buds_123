import { useState } from 'react'
import { Check, PackagePlus } from 'lucide-react'
import { bundleCovers, bundleTips, inr, products, type Colorway, type Product } from '../data'
import { thumb } from '../lib/thumbs'

type Props = {
  color: Colorway
  onAddBundle: (product: Product, colorId: string, unitPrice: number, note: string, key: string) => void
}

const earbudChoices = products.filter((p) => p.kind === 'stem' || p.kind === 'pod' || p.kind === 'gaming')

export default function Bundle({ color, onAddBundle }: Props) {
  const [budId, setBudId] = useState<number>(earbudChoices[0].id)
  const [coverId, setCoverId] = useState<string>(bundleCovers[0].id)
  const [tipId, setTipId] = useState<string>(bundleTips[0].id)

  const bud = earbudChoices.find((p) => p.id === budId) ?? earbudChoices[0]
  const cover = bundleCovers.find((c) => c.id === coverId) ?? null
  const tip = bundleTips.find((t) => t.id === tipId) ?? null

  const fullSet = Boolean(bud && cover && tip)
  const rawTotal = bud.price + (cover?.price ?? 0) + (tip?.price ?? 0)
  const discount = fullSet ? Math.round(rawTotal * 0.1) : 0
  const total = rawTotal - discount

  const add = () => {
    const parts = [cover?.name, tip?.name].filter(Boolean)
    const note = parts.length
      ? `Bundle: + ${parts.join(' + ')}${fullSet ? ' (10% off)' : ''}`
      : undefined
    const key = `bundle-${bud.id}-${color.id}-${cover?.id ?? 'none'}-${tip?.id ?? 'none'}`
    onAddBundle(bud, color.id, total, note ?? '', key)
  }

  return (
    <section className="bundle pad" id="bundle">
      <div className="head">
        <h2>Build your bundle</h2>
        <p>Pick earbuds, a case cover and ear tips. Complete all three for 10% off the full set.</p>
      </div>
      <div className="bundle-grid">
        <div className="bundle-steps">
          <div className="bundle-group">
            <h3>1. Earbuds</h3>
            <div className="bundle-opts">
              {earbudChoices.map((p) => (
                <button key={p.id} type="button" className="bundle-opt" aria-pressed={budId === p.id} onClick={() => setBudId(p.id)}>
                  <img src={thumb(p.kind, color)} alt="" />
                  <div>
                    <strong>{p.name}</strong>
                    <span>{inr(p.price)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bundle-group">
            <h3>2. Case cover</h3>
            <div className="chips">
              <button type="button" aria-pressed={!coverId} onClick={() => setCoverId('')}>No cover</button>
              {bundleCovers.map((c) => (
                <button key={c.id} type="button" aria-pressed={coverId === c.id} onClick={() => setCoverId(c.id)}>
                  {c.name} · {inr(c.price)}
                </button>
              ))}
            </div>
            {cover && <p className="muted">{cover.note}</p>}
          </div>

          <div className="bundle-group">
            <h3>3. Ear tips</h3>
            <div className="chips">
              <button type="button" aria-pressed={!tipId} onClick={() => setTipId('')}>No extra tips</button>
              {bundleTips.map((t) => (
                <button key={t.id} type="button" aria-pressed={tipId === t.id} onClick={() => setTipId(t.id)}>
                  {t.name} · {inr(t.price)}
                </button>
              ))}
            </div>
            {tip && <p className="muted">{tip.note}</p>}
          </div>
        </div>

        <aside className="bundle-summary" aria-live="polite">
          <div className="row between">
            <h3>Your set</h3>
            {fullSet && <span className="badge"><Check size={14} /> 10% full-set discount</span>}
          </div>
          <ul className="bundle-list">
            <li><span>{bud.name} ({color.name})</span><b>{inr(bud.price)}</b></li>
            <li><span>{cover ? cover.name : 'No case cover'}</span><b>{cover ? inr(cover.price) : '—'}</b></li>
            <li><span>{tip ? tip.name : 'No extra ear tips'}</span><b>{tip ? inr(tip.price) : '—'}</b></li>
          </ul>
          <dl className="totals">
            <dt>Items total</dt><dd>{inr(rawTotal)}</dd>
            {discount > 0 && <><dt>Full-set savings (10%)</dt><dd>−{inr(discount)}</dd></>}
            <dt className="big">Bundle total</dt><dd className="big">{inr(total)}</dd>
          </dl>
          <button type="button" className="btn primary full" onClick={add}>
            <PackagePlus size={18} /> Add {fullSet ? 'full bundle' : 'selection'} to bag, {inr(total)}
          </button>
        </aside>
      </div>
    </section>
  )
}
