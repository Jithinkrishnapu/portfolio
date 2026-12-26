'use client'

/**
 * Winter snowfall. Flakes drift behind the navbar, settle on any element marked
 * `data-snow`, and get pushed around / brushed off by the pointer.
 * `data-snow="fixed"` marks fixed UI, whose snow is drawn above the page layer.
 */

import { useCallback, useEffect, useRef, useState } from 'react'

const COL = 3 // px per snow column
const MAX_DEPTH = 13
const KEY = 'jk-snow'

/** December to February. */
const inSeason = () => [11, 0, 1].includes(new Date().getMonth())

export function useSnow() {
  // Decided after mount: the server doesn't know the visitor's date or preferences.
  const [available, setAvailable] = useState(false)
  const [on, setOn] = useState(false)

  useEffect(() => {
    if (!inSeason()) return
    setAvailable(true)
    let saved: string | null = null
    try {
      saved = localStorage.getItem(KEY)
    } catch {}
    setOn(saved ? saved === 'on' : !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  const toggle = useCallback(() => {
    setOn(!on)
    try {
      localStorage.setItem(KEY, on ? 'off' : 'on')
    } catch {}
  }, [on])

  return { available, on, toggle }
}

type Flake = { x: number; y: number; vx: number; vy: number; r: number; a: number; phase: number; passed?: Surface }
type Powder = { x: number; y: number; vx: number; vy: number; r: number; life: number }
type Surface = { el: HTMLElement; h: Float32Array; x: number; y: number; w: number; radius: number; alpha: number; visible: boolean }

/** How far the rounded top edge sits below the box top at `x`. */
const edge = (s: Surface, x: number) => {
  const d = Math.min(x, s.w - x)
  if (d >= s.radius) return 0
  const k = s.radius - Math.max(d, 0)
  return s.radius - Math.sqrt(s.radius * s.radius - k * k)
}

/** Snow thins out towards the corners, where it would slide off. */
const capacity = (s: Surface, x: number) => {
  const k = Math.max(0, Math.min(1, Math.min(x, s.w - x) / Math.max(s.radius, 16)))
  return MAX_DEPTH * k * (2 - k) * (0.8 + 0.2 * Math.sin(x * 0.045 + s.w))
}

/** Elements fade in and out via inline opacity on themselves or an ancestor. */
const opacityOf = (el: HTMLElement) => {
  let o = 1
  for (let n: HTMLElement | null = el; n && n !== document.body; n = n.parentElement) {
    if (n.style.opacity) o *= parseFloat(n.style.opacity)
  }
  return o
}

export function Snowfall() {
  const backRef = useRef<HTMLCanvasElement>(null)
  const frontRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvases = [backRef.current!, frontRef.current!]
    const [back, front] = canvases.map((c) => c.getContext('2d')!)
    const surfaces = new Map<HTMLElement, Surface>()
    const powder: Powder[] = []
    let flakes: Flake[] = []
    let W = 0
    let H = 0
    let raf = 0
    let last = performance.now()
    let scan = 0
    const pointer = { x: -999, y: -999, vx: 0, vy: 0 }

    const spawn = (y: number): Flake => {
      const depth = Math.random() ** 1.6
      return {
        x: Math.random() * W,
        y,
        vx: 0,
        vy: 28 + depth * 50,
        r: 0.8 + depth * 2.2,
        a: 0.3 + depth * 0.55,
        phase: Math.random() * Math.PI * 2,
      }
    }

    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2)
      const oldW = W
      W = window.innerWidth
      H = window.innerHeight
      canvases.forEach((c) => {
        c.width = W * dpr
        c.height = H * dpr
      })
      back.setTransform(dpr, 0, 0, dpr, 0, 0)
      front.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Mobile browsers fire resize as the URL bar hides; keep the flakes then.
      if (W !== oldW) {
        const n = Math.round(Math.max(45, Math.min(170, (W * H) / 8500)))
        flakes = Array.from({ length: n }, () => spawn(Math.random() * H))
      }
    }

    const measure = (now: number) => {
      if (now > scan) {
        scan = now + 500
        const found = new Set(document.querySelectorAll<HTMLElement>('[data-snow]'))
        surfaces.forEach((_, el) => !found.has(el) && surfaces.delete(el))
        found.forEach((el) => {
          if (!surfaces.has(el)) surfaces.set(el, { el, h: new Float32Array(0), x: 0, y: 0, w: 0, radius: 0, alpha: 0, visible: false })
        })
      }
      surfaces.forEach((s) => {
        const b = s.el.getBoundingClientRect()
        s.visible = b.width > 0 && b.top > -20 && b.top < H + 20
        if (!s.visible) return
        s.x = b.left
        s.y = b.top
        s.w = b.width
        s.alpha = opacityOf(s.el)
        const n = Math.ceil(b.width / COL) + 1
        if (n !== s.h.length) {
          // Elements scale in and resize; keep whatever has already settled.
          const h = new Float32Array(n)
          h.set(s.h.subarray(0, n))
          s.h = h
          s.radius = Math.min(parseFloat(getComputedStyle(s.el).borderTopLeftRadius) || 0, b.height / 2, b.width / 2)
        }
      })
    }

    const settle = (s: Surface, x: number, r: number) => {
      const c = Math.round(x / COL)
      const spread = 5
      for (let i = -spread; i <= spread; i++) {
        const j = c + i
        if (j < 0 || j >= s.h.length) continue
        s.h[j] = Math.min(capacity(s, j * COL), s.h[j] + r * 1.1 * (1 - Math.abs(i) / (spread + 1)))
      }
    }

    const brush = (s: Surface) => {
      const speed = Math.hypot(pointer.vx, pointer.vy)
      if (speed < 20 || pointer.x < s.x - 14 || pointer.x > s.x + s.w + 14 || Math.abs(pointer.y - s.y) > 40) return
      const c = Math.round((pointer.x - s.x) / COL)
      for (let j = Math.max(0, c - 5); j <= Math.min(s.h.length - 1, c + 5); j++) {
        const top = s.y + edge(s, j * COL) - s.h[j] / 2
        if (s.h[j] < 0.5 || Math.abs(pointer.y - top) > 16) continue
        if (powder.length < 260) {
          powder.push({
            x: s.x + j * COL,
            y: top,
            vx: pointer.vx * 0.12 + (Math.random() - 0.5) * 70,
            vy: -30 - Math.random() * 70 + pointer.vy * 0.05,
            r: 0.7 + Math.random() * 1.6,
            life: 1,
          })
        }
        s.h[j] *= 0.45
      }
    }

    const drawPile = (s: Surface) => {
      const ctx = s.el.dataset.snow === 'fixed' ? front : back
      const n = s.h.length
      const px = (i: number) => s.x + Math.min(i * COL, s.w)
      ctx.globalAlpha = s.alpha * 0.95
      const g = ctx.createLinearGradient(0, s.y - MAX_DEPTH, 0, s.y + 4)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(1, '#c9d6e6')
      ctx.fillStyle = g
      ctx.beginPath()
      for (let i = 0; i < n; i++) ctx.lineTo(px(i), s.y + edge(s, Math.min(i * COL, s.w)) - s.h[i])
      for (let i = n - 1; i >= 0; i--) ctx.lineTo(px(i), s.y + edge(s, Math.min(i * COL, s.w)) + Math.min(1.5, s.h[i] * 0.4))
      ctx.fill()
      ctx.globalAlpha = 1
    }

    const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) => {
      ctx.globalAlpha = a
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const t = now / 1000
      back.clearRect(0, 0, W, H)
      front.clearRect(0, 0, W, H)
      measure(now)

      const live = [...surfaces.values()].filter((s) => s.visible && s.alpha > 0.05)
      live.forEach((s) => {
        brush(s)
        // Let steep edges slump so brushed gaps get soft shoulders.
        for (let i = 1; i < s.h.length; i++) {
          const d = s.h[i] - s.h[i - 1]
          if (Math.abs(d) > 1.2) {
            s.h[i] -= d * 0.12
            s.h[i - 1] += d * 0.12
          }
        }
        drawPile(s)
      })

      const wind = Math.sin(t * 0.13) * 14 + Math.sin(t * 0.37) * 6
      back.fillStyle = '#fff'
      flakes.forEach((f, i) => {
        const dx = f.x - pointer.x
        const dy = f.y - pointer.y
        const dist = Math.hypot(dx, dy)
        if (dist < 120 && dist > 0) {
          const k = (1 - dist / 120) * dt
          f.vx += ((dx / dist) * 260 + pointer.vx * 1.2) * k
        }
        f.vx *= Math.exp(-1.6 * dt)
        f.x += (f.vx + (wind + Math.sin(t * 0.9 + f.phase) * 12) * (f.r / 2)) * dt
        const step = f.vy * dt
        f.y += step
        if (f.x < -10) f.x = W + 10
        else if (f.x > W + 10) f.x = -10

        for (const s of live) {
          const lx = f.x - s.x
          if (lx < 0 || lx > s.w || f.passed === s) continue
          const top = s.y + edge(s, lx) - (s.h[Math.round(lx / COL)] ?? 0)
          if (f.y >= top && f.y <= top + step + 2) {
            // Wide surfaces let most flakes drift past, or nothing would fall below them.
            if (Math.random() > 180 / s.w) {
              f.passed = s
              continue
            }
            settle(s, lx, f.r)
            flakes[i] = spawn(-10)
            return
          }
        }
        if (f.y > H + 10) flakes[i] = spawn(-10)
        else dot(back, f.x, f.y, f.r, f.a)
      })

      front.fillStyle = '#fff'
      for (let i = powder.length - 1; i >= 0; i--) {
        const p = powder[i]
        p.life -= dt * 1.1
        if (p.life <= 0) {
          powder.splice(i, 1)
          continue
        }
        p.vy += 260 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        dot(front, p.x, p.y, p.r, p.life * 0.9)
      }
      back.globalAlpha = front.globalAlpha = 1

      pointer.vx *= Math.exp(-10 * dt)
      pointer.vy *= Math.exp(-10 * dt)
      raf = requestAnimationFrame(frame)
    }

    let lastMove = 0
    const onMove = (e: PointerEvent) => {
      const dt = Math.max((e.timeStamp - lastMove) / 1000, 0.008)
      const clamp = (v: number) => Math.max(-900, Math.min(900, v))
      // After a pause (or a fresh touch) there is no meaningful speed to derive.
      const fresh = dt > 0.2
      pointer.vx = fresh ? 0 : clamp((e.clientX - pointer.x) / dt)
      pointer.vy = fresh ? 0 : clamp((e.clientY - pointer.y) / dt)
      pointer.x = e.clientX
      pointer.y = e.clientY
      lastMove = e.timeStamp
    }
    const onLeave = () => {
      pointer.x = pointer.y = -999
      pointer.vx = pointer.vy = 0
    }

    resize()
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <>
      <canvas ref={backRef} aria-hidden data-snow-layer="back" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />
      <canvas ref={frontRef} aria-hidden data-snow-layer="front" className="pointer-events-none fixed inset-0 z-[65] h-full w-full" />
    </>
  )
}
