'use client'

/**
 * Decorative visuals: Globe (Magic UI / cobe), AnimatedBeam (Magic UI),
 * Aurora (React Bits / Aceternity), Meteors, OrbitingCircles (Magic UI).
 */

import createGlobe from 'cobe'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react'
import { cn } from '@/lib/utils'

/* -------------------------------------------------------------------- Globe */
export function Globe({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef<number | null>(null)
  const r = useMotionValue(0)
  const rs = useSpring(r, { mass: 1, damping: 30, stiffness: 100 })

  useEffect(() => {
    let phi = 4.1
    let width = 0
    const canvas = canvasRef.current!
    const onResize = () => (width = canvas.offsetWidth)
    onResize()
    window.addEventListener('resize', onResize)
    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: width * 2,
      height: width * 2,
      phi: 0,
      theta: 0.3,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 5,
      baseColor: [0.16, 0.17, 0.2],
      markerColor: [169 / 255, 252 / 255, 3 / 255],
      glowColor: [0.12, 0.14, 0.1],
      markers: [
        { location: [23.588, 58.3829], size: 0.1 }, // Muscat — where I am now
        { location: [9.9312, 76.2673], size: 0.08 }, // Kochi
        { location: [25.2048, 55.2708], size: 0.07 }, // Dubai
        { location: [24.7136, 46.6753], size: 0.06 }, // Riyadh
        { location: [25.2854, 51.531], size: 0.05 }, // Doha
        { location: [29.3759, 47.9774], size: 0.05 }, // Kuwait
        { location: [26.2285, 50.586], size: 0.04 }, // Manama
        { location: [12.9716, 77.5946], size: 0.05 }, // Bengaluru
      ],
      onRender: (state) => {
        if (pointer.current === null) phi += 0.003
        state.phi = phi + rs.get()
        state.width = width * 2
        state.height = width * 2
      },
    })
    requestAnimationFrame(() => (canvas.style.opacity = '1'))
    return () => {
      globe.destroy()
      window.removeEventListener('resize', onResize)
    }
  }, [rs])

  return (
    <div className={cn('relative aspect-square w-full', className)}>
      <canvas
        ref={canvasRef}
        className="h-full w-full cursor-grab opacity-0 transition-opacity duration-1000 [contain:layout_paint_size] active:cursor-grabbing"
        onPointerDown={(e) => (pointer.current = e.clientX - r.get() * 200)}
        onPointerUp={() => (pointer.current = null)}
        onPointerOut={() => (pointer.current = null)}
        onPointerMove={(e) => {
          if (pointer.current !== null) r.set((e.clientX - pointer.current) / 200)
        }}
        onTouchMove={(e) => {
          if (pointer.current !== null && e.touches[0]) r.set((e.touches[0].clientX - pointer.current) / 100)
        }}
      />
    </div>
  )
}

/* ------------------------------------------------------------ AnimatedBeam */
export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  reverse = false,
  duration = 4,
  delay = 0,
}: {
  containerRef: RefObject<HTMLElement>
  fromRef: RefObject<HTMLElement>
  toRef: RefObject<HTMLElement>
  curvature?: number
  reverse?: boolean
  duration?: number
  delay?: number
}) {
  const id = useId()
  const [d, setD] = useState('')
  const [box, setBox] = useState({ w: 0, h: 0 })

  // Passive effect: in React 18 the ancestor container's ref is attached after a child's layout effect runs.
  useEffect(() => {
    const update = () => {
      const c = containerRef.current?.getBoundingClientRect()
      const a = fromRef.current?.getBoundingClientRect()
      const b = toRef.current?.getBoundingClientRect()
      if (!c || !a || !b) return
      setBox({ w: c.width, h: c.height })
      const sx = a.left - c.left + a.width / 2
      const sy = a.top - c.top + a.height / 2
      const ex = b.left - c.left + b.width / 2
      const ey = b.top - c.top + b.height / 2
      setD(`M ${sx},${sy} Q ${(sx + ex) / 2},${(sy + ey) / 2 - curvature} ${ex},${ey}`)
    }
    update()
    const ro = new ResizeObserver(update)
    if (containerRef.current) ro.observe(containerRef.current)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [containerRef, fromRef, toRef, curvature])

  const x1 = reverse ? ['90%', '-10%'] : ['10%', '110%']
  const x2 = reverse ? ['100%', '0%'] : ['0%', '100%']

  return (
    <svg aria-hidden width={box.w} height={box.h} className="pointer-events-none absolute left-0 top-0" viewBox={`0 0 ${box.w} ${box.h}`}>
      <path d={d} stroke="rgba(255,255,255,0.08)" strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d={d} stroke={`url(#${id})`} strokeWidth={2} fill="none" strokeLinecap="round" />
      <defs>
        <motion.linearGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          initial={{ x1: '0%', x2: '0%', y1: '0%', y2: '0%' }}
          animate={{ x1, x2, y1: ['0%', '0%'], y2: ['0%', '0%'] }}
          transition={{ delay, duration, ease: [0.16, 1, 0.3, 1], repeat: Infinity, repeatDelay: 0 }}
        >
          <stop stopColor="#a9fc03" stopOpacity="0" />
          <stop stopColor="#a9fc03" />
          <stop offset="32.5%" stopColor="#e8ffb8" />
          <stop offset="100%" stopColor="#e8ffb8" stopOpacity="0" />
        </motion.linearGradient>
      </defs>
    </svg>
  )
}

/* ------------------------------------------------------------------- Aurora */
export function Aurora({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <div
        className="absolute -inset-[10px] animate-aurora opacity-40 blur-[60px] will-change-transform mask-radial"
        style={{
          backgroundImage:
            'repeating-linear-gradient(100deg,#07080a 0%,#07080a 7%,transparent 10%,transparent 12%,#07080a 16%),repeating-linear-gradient(100deg,#a9fc03 10%,#2f6b00 15%,#c6ff4d 20%,#0f3d2e 25%,#7bc100 30%)',
          backgroundSize: '300%, 200%',
          backgroundPosition: '50% 50%, 50% 50%',
        }}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ Meteors */
export function Meteors({ number = 14 }: { number?: number }) {
  const [meteors, setMeteors] = useState<{ left: string; delay: string; dur: string }[]>([])
  useEffect(() => {
    setMeteors(
      Array.from({ length: number }, () => ({
        left: `${Math.floor(Math.random() * 110) - 10}%`,
        delay: `${(Math.random() * 6).toFixed(2)}s`,
        dur: `${Math.floor(Math.random() * 6 + 4)}s`,
      })),
    )
  }, [number])
  return (
    <>
      {meteors.map((m, i) => (
        <span
          key={i}
          aria-hidden
          style={{ top: '-5%', left: m.left, animationDelay: m.delay, animationDuration: m.dur }}
          className="pointer-events-none absolute h-0.5 w-0.5 rotate-[215deg] animate-meteor rounded-full bg-lime shadow-[0_0_0_1px_#ffffff10] before:absolute before:top-1/2 before:h-px before:w-[60px] before:-translate-y-1/2 before:bg-gradient-to-r before:from-lime/70 before:to-transparent before:content-['']"
        />
      ))}
    </>
  )
}

/* --------------------------------------------------------- OrbitingCircles */
export function Orbit({
  children,
  radius,
  duration = 20,
  delay = 0,
  reverse,
}: {
  children: ReactNode
  radius: number
  duration?: number
  delay?: number
  reverse?: boolean
}) {
  return (
    <>
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
        <circle cx="50%" cy="50%" r={radius} fill="none" stroke="rgba(255,255,255,0.07)" strokeDasharray="3 5" />
      </svg>
      <div
        style={{ ['--duration' as string]: duration, ['--radius' as string]: radius, animationDelay: `-${delay}s` }}
        className={cn(
          'absolute left-1/2 top-1/2 -ml-5 -mt-5 grid h-10 w-10 animate-orbit place-items-center',
          reverse && '[animation-direction:reverse]',
        )}
      >
        {children}
      </div>
    </>
  )
}
