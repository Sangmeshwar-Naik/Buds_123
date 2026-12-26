import { useEffect, useState } from 'react'

/** useState that survives a page reload. Storage can be blocked, so every access is guarded. */
export function usePersist<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem('aurix:' + key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try { localStorage.setItem('aurix:' + key, JSON.stringify(value)) } catch { /* private mode */ }
  }, [key, value])
  return [value, setValue] as const
}

export type Line = { key: string; productId: number; color: string; qty: number; engraving?: string; unitPrice?: number; note?: string }
export type Order = { id: string; placedAt: number; total: number; name: string; city: string; payment: string; items: Line[] }
export type Review = { id: string; productId: number; author: string; text: string; updatedAt: number }
