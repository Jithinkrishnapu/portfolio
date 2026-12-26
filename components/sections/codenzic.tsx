'use client'

import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import dynamic from 'next/dynamic'
import { site } from '@/lib/data'
import { BorderBeam, Magnet, ShimmerButton } from '@/components/ui/primitives'
import { Meteors } from '@/components/ui/visuals'

const Globe = dynamic(() => import('@/components/ui/visuals').then((m) => m.Globe), { ssr: false })

const pillars = ['Enterprise platforms', 'Bespoke AI solutions', 'Business automation', 'Mobile & web products']

export function Codenzic() {
  return (
    <section id="codenzic" className="relative py-32">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          data-snow
          initial={{ opacity: 0, y: 40, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative grid overflow-hidden rounded-[2.5rem] border border-white/[0.08] bg-ink-900 lg:grid-cols-2"
        >
          <Meteors number={16} />
          <BorderBeam size={300} duration={14} />
          <div className="absolute inset-0 bg-dots opacity-40 [mask-image:radial-gradient(ellipse_at_top_left,#000,transparent_70%)]" />

          <div className="relative z-10 p-10 md:p-16">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-mist-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" /> Codenzic Innovations
            </p>
            <h2 className="text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white md:text-5xl">
              The technical engine for <span className="font-serif font-normal italic text-lime">modern business.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-mist-muted">
              We build high-performance software that solves complex business challenges — from Kochi, for India and the GCC.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-2.5">
              {pillars.map((p, i) => (
                <motion.li
                  key={p}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + i * 0.08 }}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-sm text-mist"
                >
                  {p}
                </motion.li>
              ))}
            </ul>
            <div className="mt-10">
              <Magnet>
                <ShimmerButton href={site.companyUrl} target="_blank" rel="noreferrer">
                  Visit codenzic.com <ArrowUpRight className="h-4 w-4" />
                </ShimmerButton>
              </Magnet>
            </div>
          </div>

          <div className="relative min-h-[380px] lg:min-h-0">
            <div className="absolute left-1/2 top-1/2 w-[560px] max-w-[130%] -translate-x-1/2 -translate-y-[42%] lg:left-[58%]">
              <Globe />
            </div>
            <div className="absolute bottom-6 right-6 z-10 rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 text-right backdrop-blur-xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mist-dim">Market focus</p>
              <p className="text-sm text-white">India · UAE · KSA · Qatar · Oman</p>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink-900 to-transparent" />
          </div>
        </motion.div>
      </div>
    </section>
  )
}
