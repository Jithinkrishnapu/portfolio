'use client'

import { useCallback, useState } from 'react'
import type { Project } from '@/lib/data'
import { AskAI, ClickSpark, Dock, Navbar, Preloader, ScrollProgress, ToastProvider } from '@/components/ui/chrome'
import { CommandPalette } from '@/components/ui/command-palette'
import { Snowfall, useSnow } from '@/components/ui/snow'
import { Hero } from '@/components/sections/hero'
import { About } from '@/components/sections/about'
import { Expertise } from '@/components/sections/expertise'
import { Work } from '@/components/sections/work'
import { Codenzic } from '@/components/sections/codenzic'
import { Journey } from '@/components/sections/journey'
import { Philosophy } from '@/components/sections/philosophy'
import { Contact } from '@/components/sections/contact'

export function Site({ projects }: { projects: Project[] }) {
  const [palette, setPalette] = useState(false)
  const [ai, setAi] = useState(false)
  const snow = useSnow()
  const openAI = useCallback(() => setAi(true), [])

  return (
    <ToastProvider>
      <Preloader />
      <ScrollProgress />
      <Navbar onOpenPalette={() => setPalette(true)} snow={snow} />
      {snow.on && snow.season && <Snowfall key={snow.season} season={snow.season} />}
      <main className="relative overflow-x-clip">
        <Hero />
        <About />
        <Expertise />
        <Work projects={projects} />
        <Codenzic />
        <Journey />
        <Philosophy />
        <Contact />
      </main>
      <Dock />
      <AskAI open={ai} setOpen={setAi} />
      <CommandPalette open={palette} setOpen={setPalette} onAskAI={openAI} />
      <ClickSpark />
    </ToastProvider>
  )
}
