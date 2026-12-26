'use client'

/**
 * Site "chrome": floating tubelight navbar (21st.dev), mobile dock (Magic UI Dock),
 * scroll progress (Magic UI), click sparks (React Bits ClickSpark), intro curtain,
 * toast, and the Ask-AI launcher.
 */

import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { Briefcase, Command, Compass, Home, Mail, PartyPopper, Snowflake, Sparkles, User, X, Zap } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { navItems, site } from '@/lib/data'
import { cn } from '@/lib/utils'
import type { Season } from './snow'

/* ------------------------------------------------------------ active section */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string>('')
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [ids])
  return active
}

const ids = navItems.map((n) => n.id)

/* -------------------------------------------------------------------- Navbar */
export function Navbar({ onOpenPalette, snow }: { onOpenPalette: () => void; snow: { season: Season | null; on: boolean; toggle: () => void } }) {
  const active = useActiveSection(ids)
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => scrollY.on('change', (v) => setScrolled(v > 40)), [scrollY])

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
    >
      <nav
        data-snow={scrolled ? 'fixed' : undefined}
        className={cn(
          'flex w-full max-w-5xl items-center justify-between gap-4 rounded-full border py-2 pl-5 pr-2 transition-all duration-500',
          scrolled
            ? 'border-white/10 bg-ink-900/70 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl'
            : 'border-transparent bg-transparent',
        )}
      >
        <a href="#top" className="group flex items-center gap-2.5 font-semibold tracking-tight text-white">
          <span className="relative grid h-7 w-7 place-items-center rounded-full bg-lime text-[13px] font-bold text-black">
            JK
            <span className="absolute inset-0 rounded-full bg-lime/60 opacity-0 group-hover:animate-pulse-ring group-hover:opacity-100" />
          </span>
          <span className="hidden sm:inline">Jithin Krishna</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navItems.slice(0, 5).map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={cn(
                  'relative rounded-full px-4 py-2 text-sm transition-colors',
                  active === item.id ? 'text-white' : 'text-mist-muted hover:text-white',
                )}
              >
                {active === item.id && (
                  <motion.span
                    layoutId="nav-lamp"
                    className="absolute inset-0 -z-10 rounded-full bg-white/[0.07]"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  >
                    {/* the "tubelight" */}
                    <span className="absolute -top-2 left-1/2 h-1 w-8 -translate-x-1/2 rounded-t-full bg-lime">
                      <span className="absolute -left-2 -top-2 h-6 w-12 rounded-full bg-lime/25 blur-md" />
                      <span className="absolute -top-1 h-6 w-8 rounded-full bg-lime/25 blur-md" />
                    </span>
                  </motion.span>
                )}
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {snow.season && (
            <button
              onClick={snow.toggle}
              data-snow={scrolled ? undefined : 'fixed'}
              aria-label={snow.season === 'newyear' ? 'Fireworks' : 'Snowfall'}
              aria-pressed={snow.on}
              title={snow.season === 'newyear' ? (snow.on ? 'Stop the fireworks' : 'Start the fireworks') : snow.on ? 'Stop the snow' : 'Let it snow'}
              className={cn(
                'grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.03] transition-colors hover:border-white/20 hover:text-white',
                snow.on ? 'text-white' : 'text-mist-dim',
              )}
            >
              {snow.season === 'newyear' ? <PartyPopper className="h-4 w-4" /> : <Snowflake className="h-4 w-4" />}
            </button>
          )}
          <button
            onClick={onOpenPalette}
            data-snow={scrolled ? undefined : 'fixed'}
            className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-mist-muted transition-colors hover:border-white/20 hover:text-white sm:flex"
            aria-label="Open command menu"
          >
            <Command className="h-3.5 w-3.5" />
            <kbd className="font-mono">K</kbd>
          </button>
          <a
            href="#contact"
            data-snow={scrolled ? undefined : 'fixed'}
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-lime"
          >
            Let&apos;s talk
          </a>
        </div>
      </nav>
    </motion.header>
  )
}

/* --------------------------------------------------------------- Mobile Dock */
const dockItems = [
  { id: 'top', label: 'Home', icon: Home },
  { id: 'about', label: 'About', icon: User },
  { id: 'expertise', label: 'Expertise', icon: Zap },
  { id: 'work', label: 'Work', icon: Briefcase },
  { id: 'journey', label: 'Journey', icon: Compass },
  { id: 'contact', label: 'Contact', icon: Mail },
]

export function Dock() {
  const mouseX = useMotionValue(Infinity)
  return (
    <motion.div
      data-snow="fixed"
      // Centred here, not with a class: framer-motion's transform overrides Tailwind's.
      initial={{ x: '-50%', y: 80, opacity: 0 }}
      animate={{ x: '-50%', y: 0, opacity: 1 }}
      transition={{ delay: 1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className="fixed bottom-4 left-1/2 z-50 flex items-end gap-2 rounded-2xl border border-white/10 bg-ink-900/80 px-2.5 py-2 backdrop-blur-xl md:hidden"
    >
      {dockItems.map((d) => (
        <DockIcon key={d.id} mouseX={mouseX} {...d} />
      ))}
    </motion.div>
  )
}

function DockIcon({ mouseX, id, label, icon: Icon }: { mouseX: MotionValue<number>; id: string; label: string; icon: typeof Home }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const dist = useTransform(mouseX, (v) => {
    const b = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 }
    return v - b.x - b.width / 2
  })
  const size = useSpring(useTransform(dist, [-120, 0, 120], [40, 56, 40]), { mass: 0.1, stiffness: 150, damping: 12 })
  return (
    <motion.a
      ref={ref}
      href={`#${id}`}
      aria-label={label}
      style={{ width: size, height: size }}
      className="grid place-items-center rounded-xl bg-white/[0.05] text-mist active:bg-lime active:text-black"
    >
      <Icon className="h-[18px] w-[18px]" />
    </motion.a>
  )
}

/* ----------------------------------------------------------- ScrollProgress */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40 })
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-lime/0 via-lime to-lime-soft"
    />
  )
}

/* --------------------------------------------------------------- ClickSpark */
export function ClickSpark() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const sparks: { x: number; y: number; a: number; t: number }[] = []
    let raf = 0
    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio
      canvas.height = window.innerHeight * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
    }
    resize()
    const draw = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        const p = (now - s.t) / 450
        if (p >= 1) {
          sparks.splice(i, 1)
          continue
        }
        const e = 1 - Math.pow(1 - p, 3)
        const d = e * 22
        const len = 9 * (1 - e)
        ctx.strokeStyle = `rgba(169,252,3,${1 - p})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(s.x + d * Math.cos(s.a), s.y + d * Math.sin(s.a))
        ctx.lineTo(s.x + (d + len) * Math.cos(s.a), s.y + (d + len) * Math.sin(s.a))
        ctx.stroke()
      }
      raf = sparks.length ? requestAnimationFrame(draw) : 0
    }
    const onClick = (e: MouseEvent) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const t = performance.now()
      for (let i = 0; i < 8; i++) sparks.push({ x: e.clientX, y: e.clientY, a: (Math.PI * 2 * i) / 8, t })
      if (!raf) raf = requestAnimationFrame(draw)
    }
    window.addEventListener('click', onClick)
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('click', onClick)
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf)
    }
  }, [])
  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[80] h-screen w-screen" />
}

/* ------------------------------------------------------------ Intro curtain */
export function Preloader() {
  const [show, setShow] = useState(true)
  useEffect(() => {
    if (sessionStorage.getItem('jk-intro')) return setShow(false)
    sessionStorage.setItem('jk-intro', '1')
    const t = setTimeout(() => setShow(false), 1500)
    return () => clearTimeout(t)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="curtain"
          className="fixed inset-0 z-[100] grid place-items-center bg-ink-950"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="overflow-hidden">
            <motion.div
              initial={{ y: '110%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-baseline gap-3 text-4xl font-semibold tracking-[-0.04em] text-white md:text-6xl"
            >
              Jithin<span className="font-serif font-normal italic text-lime">Krishna</span>
            </motion.div>
          </div>
          <motion.div
            className="absolute bottom-10 h-px w-40 origin-left bg-lime"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.3, ease: 'easeInOut' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* -------------------------------------------------------------------- Toast */
const ToastCtx = createContext<(msg: string) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const toast = useCallback((m: string) => {
    setMsg(m)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(null), 2200)
  }, [])
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex justify-center md:bottom-8">
        <AnimatePresence>
          {msg && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-ink-800/90 px-4 py-2.5 text-sm text-white shadow-2xl backdrop-blur-xl"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              {msg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}

/* --------------------------------------------------------------- Ask AI */
export function AskAI({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-24 right-4 z-[60] flex h-[600px] max-h-[calc(100vh-140px)] w-[380px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-900 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] md:right-6"
          >
            <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-lime/10 text-lime">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-medium text-white">Ask Jithin&apos;s AI</p>
                  <p className="text-xs text-mist-dim">Trained on my work & thinking</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full text-mist-muted hover:bg-white/5 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative flex-1">
              {!loaded && (
                <div className="absolute inset-0 grid place-items-center">
                  {/* Uiverse-style dot loader */}
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="h-2 w-2 rounded-full bg-lime"
                        animate={{ y: [0, -8, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <iframe src={site.askAiUrl} title="AI assistant" className="h-full w-full" onLoad={() => setLoaded(true)} allow="microphone" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        data-snow="fixed"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2, type: 'spring', stiffness: 260, damping: 18 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="group fixed bottom-20 right-4 z-[60] flex items-center gap-2 overflow-hidden rounded-full border border-lime/30 bg-ink-900/90 py-2.5 pl-3 pr-4 text-sm font-medium text-white shadow-[0_0_30px_-6px_rgba(169,252,3,0.5)] backdrop-blur-xl md:bottom-6 md:right-6"
      >
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-lime/20 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
        <span className="relative grid h-6 w-6 place-items-center rounded-full bg-lime text-black">
          {open ? <X className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
        </span>
        <span className="relative">{open ? 'Close' : 'Ask my AI'}</span>
      </motion.button>
    </>
  )
}
