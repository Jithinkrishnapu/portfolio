'use client'

/**
 * Small animated primitives, re-implemented in the spirit of
 * Magic UI (Marquee, NumberTicker, BorderBeam, AnimatedShinyText, ShimmerButton),
 * React Bits (BlurText, SpotlightCard, Magnet, ScrollReveal) and Uiverse buttons.
 */

import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/* ------------------------------------------------------------------ Marquee */
export function Marquee({
  children,
  reverse,
  pauseOnHover = true,
  duration = 40,
  className,
}: {
  children: ReactNode
  reverse?: boolean
  pauseOnHover?: boolean
  duration?: number
  className?: string
}) {
  return (
    <div
      style={{ ['--duration' as string]: `${duration}s`, ['--gap' as string]: '1rem' }}
      className={cn('group flex overflow-hidden [gap:var(--gap)] mask-fade-x', className)}
    >
      {[0, 1].map((i) => (
        <div
          key={i}
          aria-hidden={i === 1}
          className={cn(
            'flex shrink-0 justify-around [gap:var(--gap)] animate-marquee',
            reverse && '[animation-direction:reverse]',
            pauseOnHover && 'group-hover:[animation-play-state:paused]',
          )}
        >
          {children}
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------ NumberTicker */
export function NumberTicker({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const mv = useMotionValue(0)
  const spring = useSpring(mv, { damping: 40, stiffness: 90 })
  const inView = useInView(ref, { once: true, margin: '-60px' })

  useEffect(() => {
    if (inView) mv.set(value)
  }, [inView, mv, value])

  useEffect(
    () =>
      spring.on('change', (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toString()
      }),
    [spring],
  )

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      0
    </span>
  )
}

/* -------------------------------------------------------------- BorderBeam */
export function BorderBeam({
  size = 160,
  duration = 9,
  delay = 0,
  className,
}: {
  size?: number
  duration?: number
  delay?: number
  className?: string
}) {
  return (
    <div
      aria-hidden
      style={
        {
          '--size': size,
          '--duration': duration,
          '--delay': `-${delay}s`,
        } as React.CSSProperties
      }
      className={cn(
        'pointer-events-none absolute inset-0 rounded-[inherit] [border:1px_solid_transparent]',
        '![mask-clip:padding-box,border-box] ![mask-composite:intersect] [mask:linear-gradient(transparent,transparent),linear-gradient(white,white)]',
        'after:absolute after:aspect-square after:w-[calc(var(--size)*1px)] after:animate-border-beam after:[animation-delay:var(--delay)]',
        'after:[background:linear-gradient(to_left,#a9fc03,#ffffff,transparent)] after:[offset-anchor:90%_50%]',
        'after:[offset-path:rect(0_auto_auto_0_round_calc(var(--size)*1px))]',
        className,
      )}
    />
  )
}

/* -------------------------------------------------------- AnimatedShinyText */
export function ShinyText({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      style={{ ['--shimmer-width' as string]: '120px' }}
      className={cn(
        'animate-shimmer bg-clip-text bg-no-repeat [background-position:0_0] [background-size:var(--shimmer-width)_100%]',
        'bg-gradient-to-r from-transparent via-white/90 via-50% to-transparent text-mist-muted/80',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ----------------------------------------------------------- ShimmerButton */
export function ShimmerButton({
  children,
  className,
  href,
  ...props
}: { children: ReactNode; className?: string; href: string } & ComponentPropsWithoutRef<'a'>) {
  return (
    <a
      href={href}
      style={{ ['--speed' as string]: '3s', ['--spread' as string]: '90deg' }}
      className={cn(
        'group relative z-0 inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full px-6 py-3.5',
        'bg-lime text-sm font-semibold text-black transition-transform duration-300 active:translate-y-px',
        'shadow-[0_0_0_1px_rgba(169,252,3,0.4),0_8px_30px_-6px_rgba(169,252,3,0.55)] hover:shadow-[0_0_0_1px_rgba(169,252,3,0.6),0_12px_40px_-4px_rgba(169,252,3,0.75)]',
        className,
      )}
      {...props}
    >
      {/* spark */}
      <span className="absolute inset-0 -z-10 overflow-hidden rounded-full [container-type:size]">
        <span className="absolute inset-0 h-[100cqh] animate-shimmer-slide [aspect-ratio:1]">
          <span className="absolute -inset-full w-auto animate-spin-around [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,rgba(255,255,255,0.85)_var(--spread),transparent_var(--spread))]" />
        </span>
      </span>
      <span className="absolute inset-[1.5px] -z-10 rounded-full bg-lime" />
      {children}
    </a>
  )
}

/* ------------------------------------------------------------- GhostButton */
export function GhostButton({
  children,
  className,
  href,
  ...props
}: { children: ReactNode; className?: string; href: string } & ComponentPropsWithoutRef<'a'>) {
  return (
    <a
      href={href}
      className={cn(
        'group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-6 py-3.5 text-sm font-medium text-mist',
        'backdrop-blur transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.07]',
        className,
      )}
      {...props}
    >
      {children}
    </a>
  )
}

/* ---------------------------------------------------------------- BlurText */
export function BlurText({
  text,
  className,
  delay = 0,
  as: Tag = 'span',
}: {
  text: string
  className?: string
  delay?: number
  as?: 'span' | 'h1' | 'h2' | 'p'
}) {
  const words = text.split(' ')
  const MotionTag = motion[Tag]
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      transition={{ staggerChildren: 0.07, delayChildren: delay }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block will-change-[filter,transform]"
          variants={{
            hidden: { opacity: 0, filter: 'blur(12px)', y: 18 },
            show: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
          }}
        >
          {w}
          {i < words.length - 1 && '\u00A0'}
        </motion.span>
      ))}
    </MotionTag>
  )
}

/* ------------------------------------------------------------ RotatingWord */
export function RotatingWord({ words, className }: { words: string[]; className?: string }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2400)
    return () => clearInterval(t)
  }, [words.length])

  return (
    <span className={cn('relative inline-grid align-bottom', className)}>
      {/* reserve width of the longest word */}
      <span className="invisible col-start-1 row-start-1">
        {words.reduce((a, b) => (a.length > b.length ? a : b))}
      </span>
      {words.map((w, idx) => (
        <motion.span
          key={w}
          className="col-start-1 row-start-1"
          initial={false}
          animate={
            idx === i
              ? { opacity: 1, y: '0%', filter: 'blur(0px)' }
              : { opacity: 0, y: idx === (i - 1 + words.length) % words.length ? '-60%' : '60%', filter: 'blur(8px)' }
          }
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden={idx !== i}
        >
          {w}
        </motion.span>
      ))}
    </span>
  )
}

/* ----------------------------------------------------------- SpotlightCard */
export function SpotlightCard({
  children,
  className,
  color = 'rgba(169,252,3,0.10)',
}: {
  children: ReactNode
  className?: string
  color?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect()
    ref.current!.style.setProperty('--x', `${e.clientX - r.left}px`)
    ref.current!.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={cn('group/spot relative overflow-hidden rounded-3xl card-surface', className)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{ background: `radial-gradient(420px circle at var(--x) var(--y), ${color}, transparent 45%)` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100 [mask:linear-gradient(#000,#000)_content-box,linear-gradient(#000,#000)] [mask-composite:exclude] p-px"
        style={{ background: `radial-gradient(260px circle at var(--x) var(--y), rgba(169,252,3,0.55), transparent 60%)` }}
      />
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ Magnet */
export function Magnet({ children, strength = 0.3, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useSpring(0, { stiffness: 200, damping: 15 })
  const y = useSpring(0, { stiffness: 200, damping: 15 })
  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className={cn('inline-block', className)}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * strength)
        y.set((e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onMouseLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

/* ------------------------------------------------------------ ScrollReveal */
/** Word-by-word opacity tied to scroll position (React Bits "ScrollReveal"). */
export function ScrollReveal({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className={cn('flex flex-wrap', className)} aria-label={text}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  )
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.12, 1])
  const blur = useTransform(progress, range, [4, 0])
  const filter = useTransform(blur, (b) => `blur(${b}px)`)
  return (
    <motion.span aria-hidden style={{ opacity, filter }} className="mr-[0.25em] inline-block">
      {children}
    </motion.span>
  )
}

/* ----------------------------------------------------------- SectionHeader */
export function SectionHeader({
  eyebrow,
  title,
  accent,
  description,
  align = 'left',
}: {
  eyebrow: string
  title: string
  accent?: string
  description?: string
  align?: 'left' | 'center'
}) {
  return (
    <div className={cn('mb-14 max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className={cn(
          'mb-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-lime',
          align === 'center' && 'justify-center',
        )}
      >
        <span className="h-px w-6 bg-lime/60" />
        {eyebrow}
      </motion.div>
      <h2 className="text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white md:text-6xl">
        <BlurText text={title} />
        {accent && (
          <>
            {' '}
            <BlurText text={accent} delay={0.2} className="font-serif font-normal italic tracking-[-0.01em] text-lime" />
          </>
        )}
      </h2>
      {description && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-5 text-pretty text-lg leading-relaxed text-mist-muted"
        >
          {description}
        </motion.p>
      )}
    </div>
  )
}
