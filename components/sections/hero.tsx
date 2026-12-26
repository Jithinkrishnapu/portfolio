'use client'

import { motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { site, stack } from '@/lib/data'
import { BlurText, BorderBeam, GhostButton, Magnet, Marquee, RotatingWord, ShimmerButton, ShinyText } from '@/components/ui/primitives'
import { NewYearPill } from '@/components/ui/new-year'
import { Aurora } from '@/components/ui/visuals'

function LocalTime() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () =>
      setT(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: site.timezone }).format(new Date()))
    f()
    const id = setInterval(f, 15_000)
    return () => clearInterval(id)
  }, [])
  return <span className="tabular-nums">{t || '--:--'}</span>
}

/** Portrait with 3D tilt (React Bits TiltedCard) + Magic UI BorderBeam. */
function Portrait() {
  const ref = useRef<HTMLDivElement>(null)
  const rx = useSpring(0, { stiffness: 120, damping: 14 })
  const ry = useSpring(0, { stiffness: 120, damping: 14 })
  const gx = useMotionValue(50)
  const gy = useMotionValue(50)
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.18), transparent 50%)`

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 1.1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[380px] [perspective:1000px]"
    >
      <motion.div
        ref={ref}
        data-snow
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        onMouseMove={(e) => {
          const r = ref.current!.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width
          const py = (e.clientY - r.top) / r.height
          ry.set((px - 0.5) * 16)
          rx.set((0.5 - py) * 16)
          gx.set(px * 100)
          gy.set(py * 100)
        }}
        onMouseLeave={() => {
          rx.set(0)
          ry.set(0)
        }}
        className="relative aspect-[4/5] rounded-[2rem] border border-white/10 bg-ink-800 p-2 shadow-[0_40px_100px_-30px_rgba(169,252,3,0.25)]"
      >
        <div className="relative h-full w-full overflow-hidden rounded-[1.6rem]">
          <Image src="/avatar.png" alt="Portrait of Jithin Krishna" fill priority sizes="(min-width: 1024px) 380px, 90vw" className="object-cover object-[47%_20%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-transparent" />
          <motion.div className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ background: glare }} />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5" style={{ transform: 'translateZ(40px)' }}>
            <div>
              <p className="text-lg font-semibold text-white">{site.name}</p>
              <p className="text-sm text-mist-muted">Co-Founder & CSO</p>
            </div>
            <a
              href={site.companyUrl}
              target="_blank"
              rel="noreferrer"
              className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-lime hover:text-black"
              aria-label="Visit Codenzic"
            >
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
        <BorderBeam size={220} duration={10} />
        <BorderBeam size={220} duration={10} delay={5} />
      </motion.div>

      {/* Floating chips */}
      <motion.div
        data-snow
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.3, duration: 0.6 }}
        className="absolute -left-6 top-10 animate-float rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 backdrop-blur-xl md:-left-14"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mist-dim">Building</p>
        <p className="text-sm font-medium text-white">Codenzic Innovations</p>
      </motion.div>
      <motion.div
        data-snow
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        className="absolute -right-4 bottom-24 flex animate-float items-center gap-2.5 rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 backdrop-blur-xl [animation-delay:-3s] md:-right-12"
      >
        <MapPin className="h-4 w-4 text-lime" />
        <div className="text-sm">
          <p className="font-medium text-white">{site.locationShort}</p>
          <p className="font-mono text-xs text-mist-dim">
            <LocalTime /> {site.timezoneLabel}
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const mx = useMotionValue(-1000)
  const my = useMotionValue(-1000)
  const spotlight = useMotionTemplate`radial-gradient(600px circle at ${mx}px ${my}px, rgba(169,252,3,0.07), transparent 40%)`
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 120])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section
      id="top"
      ref={section}
      onMouseMove={(e) => {
        const r = section.current!.getBoundingClientRect()
        mx.set(e.clientX - r.left)
        my.set(e.clientY - r.top)
      }}
      className="relative flex min-h-[100svh] flex-col overflow-hidden pt-32"
    >
      {/* Backgrounds */}
      <div aria-hidden className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_40%,transparent_100%)]" />
      <Aurora className="opacity-70" />
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: spotlight }} />
      <div aria-hidden className="absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-lime/[0.06] blur-[120px]" />
      <canvas aria-hidden data-fireworks width={0} height={0} className="pointer-events-none absolute inset-0 h-full w-full" />

      <motion.div style={{ y, opacity: fade }} className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-16 px-6 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <div className="mb-8 flex flex-wrap items-center gap-3">
            <motion.a
              href="#contact"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="group inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-2 pr-4 text-sm backdrop-blur transition hover:border-lime/30"
            >
              <span className="relative flex h-5 items-center gap-1.5 rounded-full bg-lime/10 px-2 font-mono text-[10px] uppercase tracking-wider text-lime">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
                </span>
                Open
              </span>
              <ShinyText>Taking on new partnerships</ShinyText>
              <ArrowRight className="h-3.5 w-3.5 text-mist-muted transition-transform group-hover:translate-x-0.5" />
            </motion.a>
            <NewYearPill />
          </div>

          <h1 className="text-balance text-[clamp(2.75rem,7vw,5.75rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-white">
            <BlurText text="Building growth" delay={0.7} />
            <br />
            <BlurText text="through" delay={0.85} />{' '}
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
              className="font-serif font-normal italic tracking-[-0.02em] text-lime"
            >
              <RotatingWord words={['technology', 'automation', 'AI systems', 'strategy']} />
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="mt-8 max-w-xl text-pretty text-lg leading-relaxed text-mist-muted"
          >
            I&apos;m <span className="text-white">Jithin Krishna</span>, Co-Founder &amp; Chief Strategy Officer at{' '}
            <a href={site.companyUrl} target="_blank" rel="noreferrer" className="text-white underline decoration-lime/40 underline-offset-4 transition hover:decoration-lime">
              Codenzic Innovations
            </a>
            . I help businesses transform operations through enterprise software, automation and AI — built to scale, measured in revenue.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.35 }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <Magnet>
              <ShimmerButton href="#contact" data-snow>
                Partner with me
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </ShimmerButton>
            </Magnet>
            <GhostButton href="#work" data-snow>See the work</GhostButton>
          </motion.div>
        </div>

        <Portrait />
      </motion.div>

      {/* Stack marquee + scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
        className="relative z-10 mt-16 border-y border-white/5 bg-ink-950/40 py-5 backdrop-blur-sm"
      >
        <Marquee duration={35}>
          {stack.map((s) => (
            <span key={s} className="flex items-center gap-4 whitespace-nowrap px-4 font-mono text-sm uppercase tracking-[0.14em] text-mist-dim">
              {s}
              <span className="text-lime/50">✦</span>
            </span>
          ))}
        </Marquee>
      </motion.div>
    </section>
  )
}
