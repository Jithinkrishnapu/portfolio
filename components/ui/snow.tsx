'use client'

/**
 * Winter snowfall. Flakes drift behind the navbar, settle on any element marked
 * `data-snow`, and get pushed around / brushed off by the pointer.
 * `data-snow="fixed"` marks fixed UI, whose snow is drawn above the page layer.
 * With a mouse, settled snow can be picked up and thrown.
 *
 * Around New Year the snow gives way to fireworks, drawn on the hero's
 * `data-fireworks` canvas, whose gold embers settle in the same way.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { festiveNow, isNewYear } from './new-year'

const COL = 3 // px per snow column
const MAX_DEPTH = 13
const KEY = 'jk-snow'

/** December to February. */
const inSeason = (d: Date) => [11, 0, 1].includes(d.getMonth())

const GOLD = ['#ffd166', '#ffb627', '#fff1c2']
const BURSTS = [...GOLD, '#a9fc03']

export type Season = 'snow' | 'newyear'

export function useSnow() {
  // Decided after mount: the server doesn't know the visitor's date or preferences.
  const [season, setSeason] = useState<Season | null>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const check = () => {
      const d = festiveNow()
      setSeason(isNewYear(d) ? 'newyear' : inSeason(d) ? 'snow' : null)
    }
    check()
    const id = setInterval(check, 30_000)
    let saved: string | null = null
    try {
      saved = localStorage.getItem(KEY)
    } catch {}
    setOn(saved ? saved === 'on' : !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return () => clearInterval(id)
  }, [])

  const toggle = useCallback(() => {
    setOn(!on)
    try {
      localStorage.setItem(KEY, on ? 'off' : 'on')
    } catch {}
  }, [on])

  return { season, on, toggle }
}

type Flake = { x: number; y: number; vx: number; vy: number; r: number; a: number; phase: number; passed?: Surface; color?: string }
type Powder = { x: number; y: number; vx: number; vy: number; r: number; life: number }
type Ball = { x: number; y: number; vx: number; vy: number; r: number }
type Rocket = { x: number; y: number; vy: number; top: number; color: string }
type Spark = Omit<Powder, 'r'> & { color: string }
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

export function Snowfall({ season }: { season: Season }) {
  const backRef = useRef<HTMLCanvasElement>(null)
  const frontRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvases = [backRef.current!, frontRef.current!]
    const [back, front] = canvases.map((c) => c.getContext('2d')!)
    const gold = season === 'newyear'
    const root = document.documentElement
    const surfaces = new Map<HTMLElement, Surface>()
    const powder: Powder[] = []
    let flakes: Flake[] = []
    let held: Ball | null = null
    const thrown: Ball[] = []
    const sky = document.querySelector<HTMLCanvasElement>('[data-fireworks]')
    const skyCtx = sky?.getContext('2d')
    const rockets: Rocket[] = []
    const sparks: Spark[] = []
    let nextRocket = performance.now() + 1200
    let finaleUntil = 0
    let year = festiveNow().getFullYear()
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
      if (W !== oldW && !gold) {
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
        s.h[j] = Math.min(capacity(s, j * COL) * (gold ? 0.5 : 1), s.h[j] + r * 1.1 * (1 - Math.abs(i) / (spread + 1)))
      }
    }

    const brush = (s: Surface) => {
      const speed = Math.hypot(pointer.vx, pointer.vy)
      if (held || speed < 300 || pointer.x < s.x - 14 || pointer.x > s.x + s.w + 14 || Math.abs(pointer.y - s.y) > 40) return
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

    /** The surface whose settled snow is under the pointer, if any. */
    const pileAt = (x: number, y: number) =>
      [...surfaces.values()].find((s) => {
        const lx = x - s.x
        if (!s.visible || s.alpha < 0.3 || lx < 0 || lx > s.w) return false
        const depth = s.h[Math.round(lx / COL)] ?? 0
        const base = s.y + edge(s, lx)
        return depth > 2 && y <= base && y >= base - depth - 6
      })

    const splat = (b: Ball, s?: Surface) => {
      if (s) for (let k = -2; k <= 2; k++) settle(s, b.x - s.x + k * b.r * 0.6, b.r * 0.5)
      for (let i = 0; i < b.r * 3; i++) {
        const a = -Math.PI * Math.random()
        const v = 40 + Math.random() * 160
        powder.push({ x: b.x, y: b.y, vx: Math.cos(a) * v + b.vx * 0.15, vy: Math.sin(a) * v, r: 0.8 + Math.random() * 2, life: 1 })
      }
    }

    const drawBall = (b: Ball) => {
      const g = front.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.4, 0, b.x, b.y, b.r)
      g.addColorStop(0, gold ? '#fff1c2' : '#ffffff')
      g.addColorStop(1, gold ? '#ffb627' : '#c9d6e6')
      front.fillStyle = g
      dot(front, b.x, b.y, b.r, 1)
    }

    const throwBalls = (dt: number, live: Surface[]) => {
      if (held) {
        held.x += (pointer.x - held.x) * Math.min(1, dt * 25)
        held.y += (pointer.y - held.y) * Math.min(1, dt * 25)
        drawBall(held)
      }
      for (let i = thrown.length - 1; i >= 0; i--) {
        const b = thrown[i]
        const from = b.y
        b.vy += 1100 * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        const hit =
          b.vy > 0
            ? live.find((s) => {
                const lx = b.x - s.x
                if (lx < 0 || lx > s.w) return false
                const top = s.y + edge(s, lx)
                return from <= top && b.y >= top
              })
            : undefined
        if (hit) b.y = hit.y + edge(hit, b.x - hit.x)
        if (hit || b.y > H - 2) {
          splat(b, hit)
          thrown.splice(i, 1)
        } else if (b.x < -30 || b.x > W + 30) thrown.splice(i, 1)
        else drawBall(b)
      }
    }

    const fireworks = (now: number, dt: number) => {
      if (!sky || !skyCtx) return
      const box = sky.getBoundingClientRect()
      if (box.bottom < 0) return
      const dpr = Math.min(devicePixelRatio, 2)
      if (sky.width !== Math.round(box.width * dpr) || sky.height !== Math.round(box.height * dpr)) {
        sky.width = Math.round(box.width * dpr)
        sky.height = Math.round(box.height * dpr)
      }
      skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      skyCtx.clearRect(0, 0, box.width, box.height)

      const y = festiveNow().getFullYear()
      if (y !== year) {
        year = y
        finaleUntil = now + 9000
        nextRocket = now
      }
      if (now >= nextRocket) {
        const finale = now < finaleUntil
        nextRocket = now + (finale ? 170 * Math.max(1, 900 / W) : 1300 + Math.random() * 1500)
        const start = Math.min(box.height, H - box.top)
        const top = H * (0.08 + Math.random() * 0.34)
        if (sparks.length < 1400) {
          rockets.push({
            x: box.width * (0.06 + Math.random() * 0.88),
            y: start,
            vy: -Math.sqrt(2 * 420 * Math.max(start - top, 50)),
            top,
            color: BURSTS[Math.floor(Math.random() * BURSTS.length)],
          })
        }
      }

      skyCtx.lineCap = 'round'
      // One path per colour and brightness step: far cheaper than a stroke per spark.
      const paths = new Map<string, Path2D>()
      const streak = (x: number, y: number, vx: number, vy: number, a: number, color: string) => {
        const key = `${color}|${Math.ceil(a * 5) / 5}`
        let path = paths.get(key)
        if (!path) paths.set(key, (path = new Path2D()))
        path.moveTo(x, y)
        path.lineTo(x - vx * 0.06, y - vy * 0.06)
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.vy += 420 * dt
        r.y += r.vy * dt
        streak(r.x, r.y, 0, r.vy, 0.8, '#fff1c2')
        if (r.vy < -40 && r.y > r.top) continue
        rockets.splice(i, 1)
        const power = (260 + Math.random() * 200) * Math.min(1, 0.45 + W / 2400)
        for (let k = 0; k < 76; k++) {
          const a = (k / 76) * Math.PI * 2
          const v = power * (0.45 + Math.random() * 0.6)
          sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: Math.random() < 0.3 ? '#fff1c2' : r.color })
        }
        // A few embers outlive the burst and fall through the page.
        for (let k = 0; k < 16 && flakes.length < 220; k++) {
          flakes.push({
            x: box.left + r.x,
            y: box.top + r.y,
            vx: (Math.random() - 0.5) * power * 2.4,
            vy: -80 - Math.random() * 380,
            r: 0.9 + Math.random() * 1.3,
            a: 0.95,
            phase: Math.random() * Math.PI * 2,
            color: GOLD[Math.floor(Math.random() * GOLD.length)],
          })
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]
        p.life -= dt * 0.6
        if (p.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        const drag = Math.exp(-1.7 * dt)
        p.vx *= drag
        p.vy = p.vy * drag + 70 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        streak(p.x, p.y, p.vx, p.vy, Math.min(1, p.life * 1.5), p.color)
      }
      skyCtx.lineWidth = 2
      paths.forEach((path, key) => {
        const [color, alpha] = key.split('|')
        skyCtx.globalAlpha = Number(alpha)
        skyCtx.strokeStyle = color
        skyCtx.stroke(path)
      })
      skyCtx.globalAlpha = 1
    }

    const drawPile = (s: Surface) => {
      const ctx = s.el.dataset.snow === 'fixed' ? front : back
      const n = s.h.length
      const px = (i: number) => s.x + Math.min(i * COL, s.w)
      ctx.globalAlpha = s.alpha * 0.95
      const g = ctx.createLinearGradient(0, s.y - MAX_DEPTH, 0, s.y + 4)
      g.addColorStop(0, gold ? '#fff1c2' : '#ffffff')
      g.addColorStop(1, gold ? '#ffb627' : '#c9d6e6')
      ctx.fillStyle = g
      ctx.beginPath()
      for (let i = 0; i < n; i++) ctx.lineTo(px(i), s.y + edge(s, Math.min(i * COL, s.w)) - s.h[i])
      for (let i = n - 1; i >= 0; i--) ctx.lineTo(px(i), s.y + edge(s, Math.min(i * COL, s.w)) + Math.min(1.5, s.h[i] * 0.4))
      ctx.fill()
      if (gold) {
        // Glints wander over the settled gold.
        ctx.fillStyle = '#fffbe8'
        for (let i = 2; i < n; i += 7) {
          const glint = Math.sin(last * 0.004 + i * 2.4)
          if (s.h[i] > 1 && glint > 0.6) dot(ctx, px(i), s.y + edge(s, Math.min(i * COL, s.w)) - s.h[i], glint * 1.5, s.alpha)
        }
      }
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

      if (gold) fireworks(now, dt)
      const spent = new Set<Flake>()
      const recycle = (i: number) => {
        if (gold) spent.add(flakes[i])
        else flakes[i] = spawn(-10)
      }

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
        if (gold) f.vy += (75 - f.vy) * 1.3 * dt
        const step = f.vy * dt
        f.y += step
        if (f.x < -10) f.x = W + 10
        else if (f.x > W + 10) f.x = -10

        for (const s of live) {
          const lx = f.x - s.x
          if (lx < 0 || lx > s.w || f.passed === s) continue
          const top = s.y + edge(s, lx) - (s.h[Math.round(lx / COL)] ?? 0)
          if (step > 0 && f.y >= top && f.y <= top + step + 2) {
            // Wide surfaces let most flakes drift past, or nothing would fall below them.
            if (!gold && Math.random() > 180 / s.w) {
              f.passed = s
              continue
            }
            settle(s, lx, f.r)
            recycle(i)
            return
          }
        }
        if (f.y > H + 10) recycle(i)
        else {
          if (f.color) back.fillStyle = f.color
          dot(back, f.x, f.y, f.r, gold ? 0.65 + 0.35 * Math.sin(t * 14 + f.phase) : f.a)
        }
      })
      if (spent.size) flakes = flakes.filter((f) => !spent.has(f))

      throwBalls(dt, live)
      const cursor = held ? 'grabbing' : pileAt(pointer.x, pointer.y) ? 'grab' : ''
      if (root.style.cursor !== cursor) root.style.cursor = cursor

      front.fillStyle = gold ? '#ffd166' : '#fff'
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
    // Mouse only: on touch screens this gesture is scrolling.
    const onDown = (e: MouseEvent) => {
      if (e.button !== 0 || (e.target as Element).closest('a, button, input, [role=dialog]')) return
      const s = pileAt(e.clientX, e.clientY)
      if (!s) return
      e.preventDefault() // no text selection while dragging
      const c = Math.round((e.clientX - s.x) / COL)
      let area = 0
      for (let j = Math.max(0, c - 10); j <= Math.min(s.h.length - 1, c + 10); j++) {
        const take = s.h[j] * 0.85 * (1 - Math.abs(j - c) / 14)
        area += take * COL
        s.h[j] -= take
      }
      held = { x: e.clientX, y: e.clientY, vx: 0, vy: 0, r: Math.max(4, Math.min(12, Math.sqrt(area / Math.PI) * 1.2)) }
    }
    const onUp = () => {
      if (!held) return
      thrown.push({ ...held, vx: pointer.vx * 0.9, vy: pointer.vy * 0.9 })
      held = null
    }
    const onLeave = () => {
      pointer.x = pointer.y = -999
      pointer.vx = pointer.vy = 0
    }

    resize()
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('blur', onUp)
    root.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('blur', onUp)
      root.removeEventListener('pointerleave', onLeave)
      root.style.cursor = ''
      if (sky) sky.width = 0
    }
  }, [season])

  return (
    <>
      <canvas ref={backRef} aria-hidden data-snow-layer="back" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />
      <canvas ref={frontRef} aria-hidden data-snow-layer="front" className="pointer-events-none fixed inset-0 z-[65] h-full w-full" />
    </>
  )
}
