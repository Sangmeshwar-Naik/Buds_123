import { motion } from 'framer-motion'
import type { Colorway } from '../data'
import { inr, products } from '../data'
import Viewer from './Viewer'
import Swatches from './Swatches'

type Props = { color: Colorway; onColor: (c: Colorway) => void; onBuy: () => void }

export default function Hero({ color, onColor, onBuy }: Props) {
  return (
    <section className="hero" id="home">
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
      <Viewer kind="stem" color={color} label={`AURIX Buds Pro earbuds in ${color.name}`} />
      <div className="hero-foot">
        <p>Buds Pro: noise cancelling earbuds with 32 hours of listening. Drag them around, then pick a colour.</p>
        <Swatches value={color} onChange={onColor} />
        <div className="row">
          <button className="btn primary" onClick={onBuy}>Add Buds Pro, {inr(products[0].price)}</button>
          <a className="btn" href="#lab">Hear the sound lab</a>
        </div>
      </div>
    </section>
  )
}
