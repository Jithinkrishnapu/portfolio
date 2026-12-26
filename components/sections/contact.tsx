'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { useState } from 'react'
import { site, socials } from '@/lib/data'
import { useToast } from '@/components/ui/chrome'
import { GhostButton, Magnet, ShimmerButton, SpotlightCard } from '@/components/ui/primitives'
import { Aurora } from '@/components/ui/visuals'

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  const toast = useToast()
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(site.email)
        setCopied(true)
        toast('Email copied — talk soon')
        setTimeout(() => setCopied(false), 1800)
      }}
      className="group inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-2 pl-5 pr-2 text-sm text-mist transition hover:border-white/20"
    >
      <span className="font-mono">{site.email}</span>
      <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-white/10 transition group-hover:bg-lime group-hover:text-black">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={copied ? 'y' : 'n'} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.18 }}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  )
}

export function Contact() {
  return (
    <section id="contact" className="relative pt-32">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          data-snow
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2.5rem] border border-white/[0.08] bg-ink-900 px-6 py-20 text-center md:px-16 md:py-28"
        >
          <Aurora className="opacity-60" />
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,#000_10%,transparent_70%)]" />
          <div className="relative z-10">
            <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.22em] text-lime">Let&apos;s work together</p>
            <h2 className="mx-auto max-w-3xl text-balance text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[1] tracking-[-0.045em] text-white">
              Let&apos;s build something that <span className="font-serif font-normal italic text-lime">creates impact.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-mist-muted">
              Looking for a technical co-founder, a strategic partner or executive-level digital consulting? Let&apos;s start a conversation.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Magnet>
                <ShimmerButton href={`mailto:${site.email}?subject=Business%20Consultation`}>
                  <Mail className="h-4 w-4" /> Book a consultation
                </ShimmerButton>
              </Magnet>
              <GhostButton href={socials[0].href} target="_blank" rel="noreferrer">
                Strategic partnership <ArrowUpRight className="h-4 w-4" />
              </GhostButton>
            </div>
            <div className="mt-8 flex justify-center">
              <CopyEmail />
            </div>
          </div>
        </motion.div>

        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {socials.map((s, i) => (
            <motion.a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <SpotlightCard className="group flex items-center justify-between rounded-2xl p-5">
                <div>
                  <p className="text-sm font-medium text-white">{s.name}</p>
                  <p className="mt-0.5 truncate font-mono text-xs text-mist-dim">{s.handle}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-mist-dim transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime" />
              </SpotlightCard>
            </motion.a>
          ))}
        </div>
      </div>

      <Footer />
    </section>
  )
}

function Footer() {
  return (
    <footer className="relative mt-32 overflow-hidden border-t border-white/5 pb-28 pt-12 md:pb-10">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-6 text-sm text-mist-dim md:flex-row">
        <p>
          © {new Date().getFullYear()} {site.name}. Co-Founder @{' '}
          <a href={site.companyUrl} target="_blank" rel="noreferrer" className="text-mist hover:text-lime">
            Codenzic Innovations
          </a>
        </p>
        <p className="flex items-center gap-4">
          <span>
            Press <kbd className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[11px] text-mist">⌘K</kbd> anywhere
          </span>
          <a href="#top" className="text-mist hover:text-lime">Back to top ↑</a>
        </p>
      </div>
      {/* Giant wordmark (21st.dev footer pattern) */}
      <motion.p
        aria-hidden
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none mt-10 select-none text-center text-[18.5vw] font-semibold leading-[0.8] tracking-[-0.06em] text-transparent [background:linear-gradient(to_bottom,rgba(255,255,255,0.14),transparent_85%)] [-webkit-background-clip:text] [background-clip:text]"
      >
        Jithin
      </motion.p>
    </footer>
  )
}
