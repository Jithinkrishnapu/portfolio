'use client'

/** ⌘K command menu — the Linear / Raycast / Vercel pattern (see Mobbin). */

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Copy, CornerDownLeft, Hash, Mail, Search, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { navItems, site, socials } from '@/lib/data'
import { cn } from '@/lib/utils'
import { useToast } from './chrome'

type Action = { id: string; label: string; group: string; icon: typeof Hash; hint?: string; run: () => void }

export function CommandPalette({ open, setOpen, onAskAI }: { open: boolean; setOpen: (v: boolean) => void; onAskAI: () => void }) {
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const toast = useToast()

  const actions: Action[] = useMemo(
    () => [
      ...navItems.map((n) => ({
        id: n.id,
        label: n.label,
        group: 'Navigate',
        icon: Hash,
        run: () => document.getElementById(n.id)?.scrollIntoView({ behavior: 'smooth' }),
      })),
      {
        id: 'copy-email',
        label: 'Copy email address',
        group: 'Actions',
        icon: Copy,
        hint: site.email,
        run: () => {
          navigator.clipboard.writeText(site.email)
          toast('Email copied to clipboard')
        },
      },
      { id: 'mail', label: 'Send an email', group: 'Actions', icon: Mail, run: () => (window.location.href = `mailto:${site.email}`) },
      { id: 'ai', label: 'Ask my AI assistant', group: 'Actions', icon: Sparkles, run: onAskAI },
      { id: 'codenzic', label: 'Visit Codenzic Innovations', group: 'Links', icon: ArrowUpRight, run: () => window.open(site.companyUrl, '_blank') },
      ...socials.map((s) => ({
        id: s.name,
        label: s.name,
        group: 'Links',
        icon: ArrowUpRight,
        hint: s.handle,
        run: () => window.open(s.href, '_blank'),
      })),
    ],
    [toast, onAskAI],
  )

  const filtered = actions.filter((a) => (a.label + a.group + (a.hint ?? '')).toLowerCase().includes(q.toLowerCase()))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!open)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  useEffect(() => {
    if (open) {
      setQ('')
      setIdx(0)
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  useEffect(() => setIdx(0), [q])

  const runAt = (i: number) => {
    const a = filtered[i]
    if (!a) return
    setOpen(false)
    setTimeout(a.run, 80)
  }

  let lastGroup = ''

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex items-start justify-center bg-black/60 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-label="Command menu"
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-ink-900/95 shadow-[0_40px_120px_-20px_rgba(0,0,0,1)]"
          >
            <div className="flex items-center gap-3 border-b border-white/5 px-4">
              <Search className="h-4 w-4 text-mist-dim" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setIdx((i) => Math.min(i + 1, filtered.length - 1))
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    setIdx((i) => Math.max(i - 1, 0))
                  } else if (e.key === 'Enter') runAt(idx)
                }}
                placeholder="Jump to a section, copy email, open a link…"
                className="h-14 w-full bg-transparent text-[15px] text-white placeholder:text-mist-dim focus:outline-none"
              />
              <kbd className="rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-mist-dim">ESC</kbd>
            </div>
            <ul className="max-h-[360px] overflow-y-auto p-2">
              {filtered.length === 0 && <li className="px-3 py-10 text-center text-sm text-mist-dim">No results for “{q}”</li>}
              {filtered.map((a, i) => {
                const header = a.group !== lastGroup
                lastGroup = a.group
                return (
                  <li key={a.id}>
                    {header && <p className="px-3 pb-1.5 pt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-mist-dim">{a.group}</p>}
                    <button
                      onMouseMove={() => setIdx(i)}
                      onClick={() => runAt(i)}
                      className={cn(
                        'relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors',
                        i === idx ? 'text-white' : 'text-mist-muted',
                      )}
                    >
                      {i === idx && <motion.span layoutId="cmd-hl" className="absolute inset-0 -z-10 rounded-xl bg-white/[0.06]" transition={{ duration: 0.15 }} />}
                      <a.icon className={cn('h-4 w-4', i === idx && 'text-lime')} />
                      <span className="flex-1">{a.label}</span>
                      {a.hint && <span className="text-xs text-mist-dim">{a.hint}</span>}
                      {i === idx && <CornerDownLeft className="h-3.5 w-3.5 text-mist-dim" />}
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="flex items-center justify-between border-t border-white/5 px-4 py-2.5 font-mono text-[10px] text-mist-dim">
              <span>↑↓ navigate · ↵ select</span>
              <span>jithinkrishna.com</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
