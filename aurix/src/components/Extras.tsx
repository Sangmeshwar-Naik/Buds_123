import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { inr, products, type Colorway, type Product } from '../data'
import { thumb } from '../lib/thumbs'

const questions = [
  { q: 'Where do you listen most?', a: [['Commuting', [1, 4]], ['At a desk', [4, 1]], ['Gaming', [3]], ['Gym or running', [5, 2]]] },
  { q: 'What matters most?', a: [['Blocking noise', [1, 4]], ['Light comfort', [2]], ['No lag', [3, 6]], ['Long battery', [4, 5]]] },
  { q: 'What is your budget?', a: [['Under ₹3,000', [5, 6]], ['Up to ₹7,000', [2, 3]], ['Up to ₹10,000', [1]], ['No limit', [4, 1]]] },
] as const
const budgets = [3000, 7000, 10000, 99999]

export function Finder({ color, onOpen }: { color: Colorway; onOpen: (p: Product) => void }) {
  const [answers, setAnswers] = useState<number[]>([])
  const step = answers.length
  const result = () => {
    const score = new Map<number, number>()
    answers.forEach((a, i) => questions[i].a[a][1].forEach((id, rank) => score.set(id, (score.get(id) ?? 0) + 3 - rank)))
    const affordable = products.filter((p) => p.price <= budgets[answers[2]])
    return affordable.sort((a, b) => (score.get(b.id) ?? 0) - (score.get(a.id) ?? 0))[0]
  }
  const pick = step === 3 ? result() : null
  return (
    <section className="finder pad" id="finder">
      <div className="head"><h2>Find your match</h2><p>Three questions, one recommendation.</p></div>
      <div className="steps" aria-hidden="true">{questions.map((_, i) => <i key={i} className={i < step ? 'done' : ''} />)}</div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -60, opacity: 0 }} transition={{ duration: 0.25 }}>
          {pick ? (
            <div className="match">
              <img src={thumb(pick.kind, color)} alt="" />
              <div>
                <h3>{pick.name}</h3><p>{pick.description}</p>
                <div className="row">
                  <button className="btn primary" onClick={() => onOpen(pick)}>View {pick.name}, {inr(pick.price)}</button>
                  <button className="btn" onClick={() => setAnswers([])}>Start again</button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <h3>{questions[step].q}</h3>
              <div className="answers">{questions[step].a.map(([label], i) => <button key={label} onClick={() => setAnswers([...answers, i])}>{label}</button>)}</div>
              {step > 0 && <button className="link" onClick={() => setAnswers(answers.slice(0, -1))}>Back</button>}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  )
}

export function Battery() {
  const [hours, setHours] = useState(3)
  return (
    <section className="battery pad" id="battery">
      <div className="head"><h2>How often will you charge?</h2><p>Based on the rated hours at moderate volume. Real use varies.</p></div>
      <label className="slider big">I listen {hours} {hours === 1 ? 'hour' : 'hours'} a day
        <input type="range" min={1} max={12} value={hours} onChange={(e) => setHours(+e.target.value)} />
      </label>
      <ul>
        {products.filter((p) => p.hours).map((p) => {
          const days = p.hours / hours
          return (
            <li key={p.id}><span>{p.name}</span>
              <div><motion.i animate={{ width: `${Math.min(100, (days / 20) * 100)}%` }} /></div>
              <b>every {days >= 10 ? Math.floor(days) : Math.floor(days * 2) / 2} days</b></li>
          )
        })}
      </ul>
    </section>
  )
}

const faqs = [
  ['Is this a real shop?', 'No. AURIX is a concept brand. Orders are saved only in your browser and nothing is charged or shipped.'],
  ['Which tip size should I use?', 'Start with medium. If bass sounds thin or the bud slips, go one size up. If it aches, go one size down.'],
  ['What is a safe listening volume?', 'Lower is safer. A common guide is no more than 60% volume for 60 minutes before taking a break.'],
  ['Do the earbuds work with iPhone and Android?', 'The concept design uses standard Bluetooth, which both support. Line needs a USB-C port.'],
]

export function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="faq pad" id="faq">
      <div className="head"><h2>Questions</h2></div>
      <div>
        {faqs.map(([q, a], i) => (
          <div key={q} className="qa">
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{q}<span>{open === i ? '−' : '+'}</span></button>
            <AnimatePresence initial={false}>{open === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>{a}</motion.p>}</AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  )
}
