'use client'

/** New Year clock: a countdown pill and a year that flips at the visitor's local midnight. */

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

let offset: number | undefined

/** Current time. `?newyear=20` previews the page as if midnight were 20 seconds away. */
export function festiveNow() {
  if (offset === undefined) {
    const q = new URLSearchParams(window.location.search).get('newyear')
    const midnight = new Date(new Date().getFullYear() + 1, 0, 1).getTime()
    offset = q === null ? 0 : midnight - (Number(q) || 15) * 1000 - Date.now()
  }
  return new Date(Date.now() + offset)
}

/** 31 December to 2 January. */
export const isNewYear = (d: Date) => (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() <= 2)

/** Null until mounted, because the server doesn't know the visitor's clock. */
function useClock() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const tick = () => setNow(festiveNow())
    tick()
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [])
  return now
}

function FlipYear({ year, className }: { year: number; className?: string }) {
  const still = useReducedMotion()
  return (
    <span className={cn('inline-flex align-bottom [perspective:300px]', className && 'gap-[3px]')}>
      <span className="sr-only">{year}</span>
      {String(year).split('').map((digit, i) => (
        <span key={i} aria-hidden className={cn('relative grid overflow-hidden', className)}>
          <AnimatePresence initial={false}>
            <motion.span
              key={digit}
              className="col-start-1 row-start-1 text-center"
              initial={still ? false : { rotateX: 90, y: '-60%', opacity: 0 }}
              animate={{ rotateX: 0, y: 0, opacity: 1 }}
              exit={still ? { opacity: 0, transition: { duration: 0 } } : { rotateX: -90, y: '60%', opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}

export function NewYearPill() {
  const now = useClock()
  if (!now || !isNewYear(now)) return null
  const year = now.getFullYear()
  const left = Math.max(0, Math.ceil((new Date(year + 1, 0, 1).getTime() - now.getTime()) / 1000))
  const time = [left / 3600, (left / 60) % 60, left % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':')
  return (
    <motion.div
      data-snow
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.75 }}
      className="inline-flex items-center gap-3 rounded-full border border-[#ffd166]/30 bg-ink-900/80 py-1.5 pl-3 pr-4 text-sm text-mist-muted"
    >
      <FlipYear year={year} className="w-[1.35em] rounded-[5px] bg-[#ffd166]/15 py-0.5 font-mono font-semibold text-[#ffd166]" />
      {now.getMonth() === 0 ? (
        <span className="text-white">Happy New Year</span>
      ) : (
        <span>
          <span className="font-mono tabular-nums text-white">{time}</span> to {year + 1}
        </span>
      )}
    </motion.div>
  )
}

/** Copyright year; flips along with the pill. */
export function CurrentYear() {
  const now = useClock()
  return <FlipYear year={(now ?? new Date()).getFullYear()} />
}
