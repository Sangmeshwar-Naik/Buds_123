import { useEffect, useRef, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'

type Props = { title: string; onClose: () => void; children: ReactNode; side?: boolean; wide?: boolean }

/** Shared dialog: Escape closes, focus is kept inside and returned afterwards. */
export default function Modal({ title, onClose, children, side, wide }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    const box = ref.current!
    if (!box.contains(document.activeElement)) box.focus()
    document.body.style.overflow = 'hidden'
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current()
      if (e.key !== 'Tab') return
      const items = [...box.querySelectorAll<HTMLElement>('button:not(:disabled),input,select,a[href],[tabindex="0"]')]
      const first = items[0], last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); last?.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
    }
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      document.body.style.overflow = ''
      before?.focus?.()
    }
  }, [])
  return (
    <motion.div className={'backdrop' + (side ? ' side' : '')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
        className={(side ? 'drawer' : 'modal') + (wide ? ' wide' : '')}
        initial={side ? { x: '100%' } : { y: 40, scale: 0.96 }} animate={side ? { x: 0 } : { y: 0, scale: 1 }}
        exit={side ? { x: '100%' } : { y: 30, scale: 0.97 }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}>
        <header><h2>{title}</h2><button className="icon" onClick={onClose} aria-label="Close"><X size={20} /></button></header>
        <div className="modal-body">{children}</div>
      </motion.div>
    </motion.div>
  )
}
