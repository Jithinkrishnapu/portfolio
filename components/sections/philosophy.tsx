'use client'

import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'
import { useRef } from 'react'
import { domains, quote } from '@/lib/data'
import { ScrollReveal } from '@/components/ui/primitives'

/** React Bits "ScrollVelocity": a marquee whose speed and direction follow your scroll. */
function VelocityRow({ items, base = 3 }: { items: string[]; base?: number }) {
  const x = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(vel, [0, 1000], [0, 5], { clamp: false })
  const dir = useRef(1)
  const wrapRef = useRef<HTMLDivElement>(null)

  useAnimationFrame((_, delta) => {
    const w = (wrapRef.current?.scrollWidth ?? 0) / 2
    if (!w) return
    let move = dir.current * base * (delta / 1000) * 20
    const f = factor.get()
    if (f < 0) dir.current = -1
    else if (f > 0) dir.current = 1
    move += dir.current * move * Math.abs(f)
    let next = x.get() - move
    if (next <= -w) next += w
    if (next > 0) next -= w
    x.set(next)
  })

  return (
    <div className="overflow-hidden mask-fade-x">
      <motion.div ref={wrapRef} style={{ x }} className="flex w-max whitespace-nowrap">
        {[...items, ...items].map((d, i) => (
          <span key={i} className="flex items-center text-[clamp(2.5rem,7vw,6rem)] font-semibold tracking-[-0.04em]">
            <span className={i % 2 ? 'text-stroke' : 'text-white/90'}>{d}</span>
            <span className="mx-8 font-serif text-[0.6em] italic text-lime">✳</span>
          </span>
        ))}
      </motion.div>
    </div>
  )
}

export function Philosophy() {
  return (
    <section aria-label="Philosophy" className="relative overflow-hidden py-32">
      <div className="space-y-2">
        <VelocityRow items={domains.slice(0, 5)} />
        <VelocityRow items={domains.slice(5)} base={-3} />
      </div>

      <div className="relative mx-auto mt-32 max-w-5xl px-6 text-center">
        <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 h-72 w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/[0.07] blur-[100px]" />
        <span aria-hidden className="block font-serif text-8xl leading-none text-lime/40">“</span>
        <ScrollReveal
          text={quote}
          className="mx-auto max-w-4xl justify-center font-serif text-[clamp(2.2rem,5.5vw,4.5rem)] italic leading-[1.1] tracking-[-0.02em] text-white"
        />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-10 inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-mist-dim"
        >
          <span className="h-px w-8 bg-lime" /> Jithin Krishna · Founder mindset
        </motion.div>
      </div>
    </section>
  )
}
