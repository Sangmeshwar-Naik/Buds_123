import { useState } from 'react'
import { motion } from 'framer-motion'
import type { Colorway } from '../data'
import { inr, products } from '../data'
import { LogoMark } from './Logo'
import Viewer from './Viewer'
import Swatches from './Swatches'

type Props = { color: Colorway; onColor: (c: Colorway) => void; onBuy: (engraving?: string) => void }

export default function Hero({ color, onColor, onBuy }: Props) {
  const [engraving, setEngraving] = useState('')
  return (
    <section className="hero" id="home">
      <div className="hero-top">
        <div className="hero-brand"><LogoMark size={38} /><span>SA AUDIO · PREMIUM COLLECTION</span></div>
        <h1 aria-label="Sound without weight">
        {['Sound', 'without', 'weight'].map((word, w) => (
          <span key={word} aria-hidden="true">
            {[...word].map((ch, i) => (
              <motion.i key={i} initial={{ y: -120 - ((i * 37) % 90), rotate: ((i * 53) % 60) - 30, opacity: 0 }}
                animate={{ y: 0, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', damping: 13, stiffness: 90, delay: w * 0.14 + i * 0.045 }}>{ch}</motion.i>
            ))}
          </span>
        ))}
        </h1>
      </div>
      <Viewer kind="stem" color={color} engraving={engraving} label={`SA Buds Pro earbuds in ${color.name}`} />
      <div className="hero-foot">
        <p>SA Buds Pro: Active Noise Cancellation, 48H playtime, IPX5 and Bluetooth 5.3. Drag them around, then pick a colour.</p>
        <Swatches value={color} onChange={onColor} />
        <label className="engrave-field">
          <span>Engrave case</span>
          <input value={engraving} maxLength={12} onChange={(e) => setEngraving(e.target.value.slice(0, 12))} placeholder="Up to 12 chars" aria-label="Case engraving, up to 12 characters" />
        </label>
        <div className="row">
          <button className="btn primary" onClick={() => onBuy(engraving)}>Add SA Buds Pro, {inr(products[0].price)}</button>
          <a className="btn" href="#lab">Hear the sound lab</a>
        </div>
      </div>
    </section>
  )
}
