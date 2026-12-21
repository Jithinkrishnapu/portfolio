'use client'

import { motion } from 'framer-motion'
import { BarChart3, Bot, Boxes, Check, Cloud, Database, FileSpreadsheet, Layers, Mail, MessageCircle, Rocket, Users, Workflow } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { SectionHeader, SpotlightCard } from '@/components/ui/primitives'
import { AnimatedBeam, Orbit } from '@/components/ui/visuals'
import { cn } from '@/lib/utils'

/* --- Card shells (Magic UI BentoGrid layout) --- */
function BentoCard({
  title,
  description,
  icon: Icon,
  visual,
  className,
  delay = 0,
}: {
  title: string
  description: string
  icon: typeof Bot
  visual: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      <SpotlightCard className="group flex h-full flex-col">
        <div className="relative h-60 overflow-hidden border-b border-white/5 md:h-64">{visual}</div>
        <div className="p-7">
          <div className="mb-3 flex items-center gap-2.5">
            <Icon className="h-4 w-4 text-lime" />
            <h3 className="text-lg font-semibold tracking-tight text-white">{title}</h3>
          </div>
          <p className="text-[15px] leading-relaxed text-mist-muted">{description}</p>
        </div>
      </SpotlightCard>
    </motion.div>
  )
}

/* --- Visual: growth bars --- */
function GrowthVisual() {
  const bars = [28, 42, 36, 58, 50, 72, 66, 88]
  return (
    <div className="absolute inset-0 flex items-end justify-center gap-3 bg-dots px-10 pb-0 pt-10">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          initial={{ height: 0 }}
          whileInView={{ height: `${h}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'w-full max-w-9 rounded-t-lg',
            i === bars.length - 1
              ? 'bg-gradient-to-t from-lime/30 to-lime shadow-[0_0_30px_rgba(169,252,3,0.4)]'
              : 'bg-gradient-to-t from-white/[0.02] to-white/[0.12] transition-colors duration-500 group-hover:to-lime/30',
          )}
        />
      ))}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 1.2 }}
        className="absolute right-6 top-6 rounded-full border border-lime/20 bg-lime/10 px-3 py-1 font-mono text-xs text-lime"
      >
        revenue ↗
      </motion.div>
    </div>
  )
}

/* --- Visual: automation beams (Magic UI AnimatedBeam) --- */
function Node({ children, nodeRef, className }: { children: ReactNode; nodeRef: React.RefObject<HTMLDivElement>; className?: string }) {
  return (
    <div
      ref={nodeRef}
      className={cn('z-10 grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-ink-800 text-mist shadow-[0_0_20px_-8px_rgba(0,0,0,0.8)]', className)}
    >
      {children}
    </div>
  )
}

function AutomationVisual() {
  const c = useRef<HTMLDivElement>(null)
  const i1 = useRef<HTMLDivElement>(null)
  const i2 = useRef<HTMLDivElement>(null)
  const i3 = useRef<HTMLDivElement>(null)
  const i4 = useRef<HTMLDivElement>(null)
  const hub = useRef<HTMLDivElement>(null)
  const o1 = useRef<HTMLDivElement>(null)
  const o2 = useRef<HTMLDivElement>(null)
  return (
    <div ref={c} className="absolute inset-0 flex items-center justify-between bg-dots px-8 md:px-14">
      <div className="flex flex-col gap-3">
        <Node nodeRef={i1}><MessageCircle className="h-4 w-4" /></Node>
        <Node nodeRef={i2}><Mail className="h-4 w-4" /></Node>
        <Node nodeRef={i3}><FileSpreadsheet className="h-4 w-4" /></Node>
        <Node nodeRef={i4}><Database className="h-4 w-4" /></Node>
      </div>
      <Node nodeRef={hub} className="h-16 w-16 border-lime/40 bg-lime text-black shadow-[0_0_50px_-6px_rgba(169,252,3,0.7)]">
        <Bot className="h-7 w-7" />
      </Node>
      <div className="flex flex-col gap-10">
        <Node nodeRef={o1}><Users className="h-4 w-4" /></Node>
        <Node nodeRef={o2}><BarChart3 className="h-4 w-4" /></Node>
      </div>
      {[i1, i2, i3, i4].map((r, k) => (
        <AnimatedBeam key={k} containerRef={c} fromRef={r} toRef={hub} curvature={(k - 1.5) * -30} delay={k * 0.3} />
      ))}
      <AnimatedBeam containerRef={c} fromRef={hub} toRef={o1} curvature={20} delay={1.2} />
      <AnimatedBeam containerRef={c} fromRef={hub} toRef={o2} curvature={-20} delay={1.5} />
    </div>
  )
}

/* --- Visual: orbiting systems --- */
function TransformVisual() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-dots">
      <div className="relative h-full w-full">
        <div className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-lime/30 bg-lime/10 text-lime">
          <Cloud className="h-6 w-6" />
        </div>
        <Orbit radius={60} duration={14}>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-ink-800"><Database className="h-4 w-4 text-mist" /></span>
        </Orbit>
        <Orbit radius={60} duration={14} delay={7}>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-ink-800"><Layers className="h-4 w-4 text-mist" /></span>
        </Orbit>
        <Orbit radius={104} duration={22} reverse>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-ink-800"><Workflow className="h-4 w-4 text-mist" /></span>
        </Orbit>
        <Orbit radius={104} duration={22} delay={11} reverse>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-ink-800"><Boxes className="h-4 w-4 text-mist" /></span>
        </Orbit>
      </div>
    </div>
  )
}

/* --- Visual: roadmap checklist --- */
function RoadmapVisual() {
  const steps = ['Discovery & problem framing', 'MVP scope', 'Ship & measure', 'Scale to PMF']
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2.5 bg-dots px-8">
      {steps.map((s, i) => (
        <motion.div
          key={s}
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 + i * 0.18, duration: 0.5 }}
          className={cn(
            'flex items-center gap-3 rounded-xl border px-4 py-2.5 text-sm',
            i === steps.length - 1 ? 'border-lime/30 bg-lime/[0.07] text-white' : 'border-white/[0.06] bg-ink-900/70 text-mist-muted',
          )}
        >
          <motion.span
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 + i * 0.18, type: 'spring', stiffness: 300 }}
            className={cn('grid h-5 w-5 place-items-center rounded-full', i === steps.length - 1 ? 'bg-lime text-black' : 'bg-white/10 text-mist')}
          >
            {i === steps.length - 1 ? <Rocket className="h-3 w-3" /> : <Check className="h-3 w-3" />}
          </motion.span>
          {s}
        </motion.div>
      ))}
    </div>
  )
}

export function Expertise() {
  return (
    <section id="expertise" className="relative py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader
          eyebrow="Expertise"
          title="Strategic"
          accent="foundations"
          description="Four disciplines I bring to every engagement — from the boardroom roadmap to the last line of production code."
        />
        <div className="grid gap-4 md:grid-cols-3">
          <BentoCard
            className="md:col-span-2"
            title="AI & Automation"
            description="Intelligent automation that connects your tools, removes manual work and sharpens decision-making."
            icon={Bot}
            visual={<AutomationVisual />}
          />
          <BentoCard
            title="Business Strategy"
            description="Aligning technical roadmaps with commercial objectives so every line of code drives revenue."
            icon={BarChart3}
            visual={<GrowthVisual />}
            delay={0.1}
          />
          <BentoCard
            title="Digital Transformation"
            description="Modernising legacy systems and workflows with modern stacks and cloud orchestration."
            icon={Cloud}
            visual={<TransformVisual />}
          />
          <BentoCard
            className="md:col-span-2"
            title="Product Strategy"
            description="Defining MVPs and scaling roadmaps that put user experience and product-market fit first."
            icon={Rocket}
            visual={<RoadmapVisual />}
            delay={0.1}
          />
        </div>
      </div>
    </section>
  )
}
