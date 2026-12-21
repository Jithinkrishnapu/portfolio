'use client'

import { motion } from 'framer-motion'
import { stats } from '@/lib/data'
import { NumberTicker, ScrollReveal, SpotlightCard } from '@/components/ui/primitives'

export function About() {
  return (
    <section id="about" className="relative py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_2fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="mb-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-lime">
              <span className="h-px w-6 bg-lime/60" />
              About
            </p>
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.03em] text-white md:text-4xl">
              A technology leader with a <span className="font-serif font-normal italic text-lime">business-first</span> mindset.
            </h2>
          </div>

          <ScrollReveal
            className="text-[clamp(1.6rem,3.2vw,2.6rem)] font-medium leading-[1.25] tracking-[-0.025em] text-white"
            text="In an era of rapid digital acceleration, I believe technology must create measurable business growth. My approach strips away the hype — focusing on structural efficiency, scalable architecture and AI integrations that solve real operational bottlenecks."
          />
        </div>

        <div className="mt-24 grid gap-4 sm:grid-cols-3">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <SpotlightCard className="p-8">
                <div className="flex items-baseline text-6xl font-semibold tracking-[-0.05em] text-white md:text-7xl">
                  {s.text ? s.text : <NumberTicker value={s.value} />}
                  <span className="text-lime">{s.suffix}</span>
                </div>
                <p className="mt-4 font-mono text-xs uppercase tracking-[0.16em] text-mist-dim">{s.label}</p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
