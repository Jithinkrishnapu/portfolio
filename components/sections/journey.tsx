'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { journey } from '@/lib/data'
import { SectionHeader } from '@/components/ui/primitives'
import { cn } from '@/lib/utils'

/** Scroll-driven timeline — 21st.dev / Aceternity "Timeline" layout with a glowing progress beam. */
export function Journey() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 55%'] })
  const height = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <section id="journey" className="relative py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader eyebrow="Evolution" title="Leadership" accent="journey" description="From writing code to shaping company strategy — each step widened the lens from features to outcomes." />

        <div ref={ref} className="relative ml-3 md:ml-[calc(30%)]">
          <div className="absolute left-0 top-0 h-full w-px bg-white/[0.08]" />
          <motion.div style={{ height }} className="absolute left-0 top-0 w-px bg-gradient-to-b from-transparent via-lime to-lime shadow-[0_0_12px_rgba(169,252,3,0.8)]">
            <span className="absolute -bottom-1 -left-[3px] h-[7px] w-[7px] rounded-full bg-lime shadow-[0_0_14px_4px_rgba(169,252,3,0.6)]" />
          </motion.div>

          <ol className="space-y-16">
            {journey.map((j, i) => {
              const last = i === journey.length - 1
              return (
                <motion.li
                  key={j.role}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-25% 0px' }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="relative pl-10 md:pl-14"
                >
                  <span
                    className={cn(
                      'absolute -left-[7px] top-2 h-[15px] w-[15px] rounded-full border-4 border-ink-950',
                      last ? 'bg-lime shadow-[0_0_20px_rgba(169,252,3,0.8)]' : 'bg-ink-600',
                    )}
                  />
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-mist-dim md:absolute md:right-full md:top-3 md:mr-12 md:whitespace-nowrap">
                    Step {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className={cn('mt-1 text-3xl font-semibold tracking-[-0.03em] md:mt-0 md:text-5xl', last ? 'text-lime' : 'text-white')}>{j.role}</h3>
                  <p className="mt-3 max-w-md text-mist-muted">{j.note}</p>
                </motion.li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
