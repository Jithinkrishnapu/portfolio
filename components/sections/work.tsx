'use client'

import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowUpRight, Code2 } from 'lucide-react'
import Image from 'next/image'
import { useRef } from 'react'
import type { Project } from '@/lib/data'
import { SectionHeader } from '@/components/ui/primitives'

const tints = ['#a9fc03', '#5eead4', '#fbbf24', '#a78bfa', '#f472b6', '#60a5fa']

/** Sticky stacking cards — React Bits "ScrollStack" / 21st.dev "stacked cards" layout. */
function StackCard({ project, i, total, progress }: { project: Project; i: number; total: number; progress: MotionValue<number> }) {
  const targetScale = 1 - (total - 1 - i) * 0.045
  const start = i / total
  const scale = useTransform(progress, [start, 1], [1, targetScale])
  const dim = useTransform(progress, [start, Math.min(start + 1 / total, 1)], [0, i === total - 1 ? 0 : 0.5])
  const tint = tints[i % tints.length]

  return (
    <div className="sticky top-24 flex h-[78vh] items-center justify-center md:top-28" style={{ paddingTop: i * 18 }}>
      <motion.article
        style={{ scale, transformOrigin: 'top center' }}
        className="group relative grid h-[min(560px,70vh)] w-full overflow-hidden rounded-[2rem] border border-white/[0.08] bg-ink-850 md:grid-cols-[1.05fr_1fr]"
      >
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-8 md:p-12">
          <div>
            <div className="mb-8 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em]">
              <span style={{ color: tint }}>{String(i + 1).padStart(2, '0')}</span>
              <span className="h-px w-8 bg-white/15" />
              <span className="text-mist-dim">{project.tag}</span>
            </div>
            <h3 className="text-3xl font-semibold tracking-[-0.03em] text-white md:text-5xl">{project.title}</h3>
            {(project.problem || project.solution) && (
              <dl className="mt-8 grid gap-5 text-[15px] leading-relaxed">
                {project.problem && (
                  <div>
                    <dt className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-mist-dim">Problem</dt>
                    <dd className="line-clamp-4 text-mist">{project.problem}</dd>
                  </div>
                )}
                {project.solution && (
                  <div>
                    <dt className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-mist-dim">Solution</dt>
                    <dd className="line-clamp-3 text-mist-muted">{project.solution}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>
          {project.metric && (
            <div className="mt-8 flex items-center gap-3">
              <span className="rounded-full px-4 py-2 text-sm font-semibold text-black" style={{ background: tint }}>
                {project.metric}
              </span>
              <span className="text-sm text-mist-dim">measured outcome</span>
            </div>
          )}
        </div>

        {/* Media */}
        <div className="relative hidden overflow-hidden md:block">
          <div className="absolute inset-0 bg-grid opacity-60" />
          <div
            className="absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-25 blur-[100px] transition-opacity duration-700 group-hover:opacity-40"
            style={{ background: tint }}
          />
          {project.image ? (
            <div className="absolute inset-6 overflow-hidden rounded-2xl border border-white/10">
              <Image src={project.image} alt={project.title} fill sizes="560px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
          ) : (
            <div className="absolute inset-8 flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink-900/80 backdrop-blur transition-transform duration-700 group-hover:-translate-y-2">
              {/* faux app window */}
              <div className="flex items-center gap-1.5 border-b border-white/5 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <span className="ml-3 font-mono text-[10px] text-mist-dim">{project.title.toLowerCase().replace(/\s+/g, '-')}.app</span>
              </div>
              <div className="grid flex-1 grid-cols-3 gap-3 p-4">
                <div className="col-span-1 space-y-2">
                  {[...Array(5)].map((_, k) => (
                    <div key={k} className="h-3 rounded bg-white/[0.06]" style={{ width: `${90 - k * 12}%` }} />
                  ))}
                </div>
                <div className="col-span-2 grid grid-rows-[auto_1fr] gap-3">
                  <div className="grid grid-cols-3 gap-2">
                    {[...Array(3)].map((_, k) => (
                      <div key={k} className="h-12 rounded-lg border border-white/5 bg-white/[0.03]" />
                    ))}
                  </div>
                  <div className="flex items-end gap-1.5 rounded-lg border border-white/5 bg-white/[0.02] p-3">
                    {[40, 65, 50, 80, 60, 95, 75].map((h, k) => (
                      <div key={k} className="flex-1 rounded-sm" style={{ height: `${h}%`, background: k === 5 ? tint : 'rgba(255,255,255,0.08)' }} />
                    ))}
                  </div>
                </div>
              </div>
              <Code2 className="absolute bottom-5 right-5 h-5 w-5 text-white/15" />
            </div>
          )}
        </div>

        <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: dim }} />
      </motion.article>
    </div>
  )
}

export function Work({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  return (
    <section id="work" className="relative py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader eyebrow="Case studies" title="Strategic" accent="impact" description="Selected systems I've led — each started with a business problem, not a tech stack." />
          <a href="#contact" className="mb-14 inline-flex items-center gap-1.5 text-sm text-mist-muted transition hover:text-lime">
            Discuss a project <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
        <div ref={ref} className="relative">
          {projects.map((p, i) => (
            <StackCard key={p.id} project={p} i={i} total={projects.length} progress={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  )
}
