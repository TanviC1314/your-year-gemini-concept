import { AnimatePresence, motion } from 'framer-motion'
import { Menu, MessageCircle, Share2, ShieldCheck, SquarePen, Sprout, Sunrise, Target, Trophy, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Composer } from './components/Composer'
import { PrivacyDialog } from './components/PrivacyDialog'
import { IconButton, Sparkle } from './components/ui'
import { answer } from './lib/answers'
import { cx, REVIEW_YEAR, uid } from './lib/util'
import { PROFILES, useStore } from './state/store'
import type { View } from './types'
import { Ask } from './views/Ask'
import { Finish } from './views/Finish'
import { Grow } from './views/Grow'
import { Plan } from './views/Plan'
import { Recognise } from './views/Recognise'
import { Reflect } from './views/Reflect'
import { Share } from './views/Share'

const STEPS: { view: View; label: string; icon: LucideIcon }[] = [
  { view: 'reflect', label: 'Reflect', icon: Sunrise },
  { view: 'recognise', label: 'Recognise', icon: Trophy },
  { view: 'grow', label: 'Grow', icon: Sprout },
  { view: 'plan', label: 'Plan', icon: Target },
]
const EXTRAS: { view: View; label: string; icon: LucideIcon }[] = [
  { view: 'ask', label: 'Ask about your year', icon: MessageCircle },
  { view: 'share', label: 'Share your year', icon: Share2 },
]
const VIEWS = [...STEPS, ...EXTRAS].map((s) => s.view).concat('finish')

const viewFromHash = (): View => {
  const name = window.location.hash.slice(1) as View
  return VIEWS.includes(name) ? name : 'reflect'
}

export default function App() {
  const { profile, state, visible, skills, update, switchProfile } = useStore()
  const [view, setView] = useState<View>(viewFromHash)
  const [drawer, setDrawer] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [privacy, setPrivacy] = useState(false)
  const [fresh, setFresh] = useState<string | null>(null)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    const onHash = () => setView(viewFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    main.current?.scrollTo(0, 0)
    setDrawer(false)
  }, [view, profile.id])

  const go = useCallback((next: View) => {
    window.location.hash = next
  }, [])

  const ask = (question: string) => {
    const challenges = state.challenges.filter((c) => !c.achievementId || visible.some((a) => a.id === c.achievementId))
    const reply = answer(question, { skills, visible, challenges, plan: state.plan })
    const id = uid()
    setFresh(id)
    update((s) => ({
      chat: [...s.chat, { id: uid(), role: 'user', text: question }, { id, role: 'assistant', ...reply }],
    }))
    go('ask')
  }

  const questions = state.chat.filter((m) => m.role === 'user').slice(-5).reverse()

  const navItem = ({ view: target, label, icon: Icon }: (typeof STEPS)[number]) => (
    <button
      key={target}
      type="button"
      aria-current={view === target ? 'page' : undefined}
      onClick={() => {
        go(target)
        setDrawer(false)
      }}
      className={cx('flex h-10 w-full items-center gap-3 rounded-full px-3.5 text-left text-sm', view === target ? 'bg-blue-wash font-medium' : 'hover:bg-hover')}
    >
      <Icon size={17} strokeWidth={1.8} />
      {label}
    </button>
  )

  const sidebar = (
    <div className="flex h-full w-68 flex-col bg-panel p-3">
      <button
        type="button"
        onClick={() => {
          setFresh(null)
          update(() => ({ chat: [] }))
          go('ask')
          setDrawer(false)
        }}
        className="mt-1 flex w-fit items-center gap-3 rounded-full bg-panel-2 py-2.5 pr-5 pl-4 text-sm hover:bg-hover"
      >
        <SquarePen size={17} /> New chat
      </button>

      <nav aria-label="Your year" className="mt-5 space-y-0.5">
        <p className="px-3.5 pb-1.5 text-xs font-semibold text-muted">Your Year, Your Growth</p>
        {STEPS.map(navItem)}
        <div className="my-2 border-t border-line-strong/60" />
        {EXTRAS.map(navItem)}
      </nav>

      <div className="mt-5 min-h-0 flex-1 overflow-y-auto">
        {questions.length > 0 && (
          <>
            <p className="px-3.5 pb-1.5 text-xs font-semibold text-muted">Recent</p>
            {questions.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  go('ask')
                  setDrawer(false)
                }}
                className="block w-full truncate rounded-full px-3.5 py-2 text-left text-sm hover:bg-hover"
              >
                {q.text}
              </button>
            ))}
          </>
        )}
      </div>

      <label className="block px-1 text-xs text-muted">
        Demo profile
        <select
          className="field mt-1 text-ink"
          value={profile.id}
          onChange={(e) => {
            setFresh(null)
            switchProfile(e.target.value)
          }}
        >
          {PROFILES.map((p) => (
            <option key={p.id} value={p.id}>{p.switcherLabel}</option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={() => {
          setDrawer(false)
          setPrivacy(true)
        }}
        className="mt-2 flex h-10 items-center gap-3 rounded-full px-3.5 text-sm hover:bg-hover"
      >
        <ShieldCheck size={17} /> Privacy and data
      </button>
    </div>
  )

  const step = STEPS.findIndex((s) => s.view === view)

  return (
    <div className="flex h-dvh">
      <aside className={cx('hidden shrink-0', !collapsed && 'lg:block')}>{sidebar}</aside>

      <AnimatePresence>
        {drawer && (
          <div className="fixed inset-0 z-40 lg:hidden" onKeyDown={(e) => e.key === 'Escape' && setDrawer(false)}>
            <motion.button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside initial={{ x: -290 }} animate={{ x: 0 }} exit={{ x: -290 }} transition={{ type: 'tween', duration: 0.22 }} className="relative h-full w-fit shadow-xl">
              {sidebar}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col" inert={drawer}>
        <header className="flex h-16 shrink-0 items-center gap-2 px-3 sm:px-5">
          <IconButton
            label="Toggle menu"
            onClick={() => (window.matchMedia('(min-width: 64rem)').matches ? setCollapsed((v) => !v) : setDrawer(true))}
          >
            <Menu size={20} />
          </IconButton>
          <Sparkle size={20} />
          <span className="text-xl text-ink-soft">Gemini</span>
          <span className="ml-1 hidden rounded-full bg-panel px-3 py-1 text-xs sm:inline">Your {REVIEW_YEAR}</span>
          <span className="ml-auto truncate rounded-full border border-line px-3 py-1 text-xs text-muted">
            <span className="sm:hidden">Concept · not Google</span>
            <span className="hidden sm:inline">Independent concept · not a Google product</span>
          </span>
          <button
            type="button"
            aria-label="Privacy and data"
            onClick={() => setPrivacy(true)}
            className="gradient-fill ml-1 flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white"
          >
            {profile.name[0]}
          </button>
        </header>

        {(step >= 0 || view === 'finish') && (
          <nav aria-label="Reflection steps" className="mx-auto flex w-full max-w-3xl shrink-0 gap-1.5 px-4 pb-2 sm:px-6">
            {STEPS.map((s, i) => {
              const reached = view === 'finish' || i <= step
              return (
                <button key={s.view} type="button" onClick={() => go(s.view)} aria-current={view === s.view ? 'step' : undefined} className="flex-1 text-left">
                  <span className={cx('block h-1 rounded-full', reached ? 'gradient-fill' : 'bg-panel-2')} />
                  <span className={cx('mt-1 block text-[11px] tracking-wide uppercase', view === s.view ? 'font-semibold' : 'text-muted')}>{s.label}</span>
                </button>
              )
            })}
          </nav>
        )}

        <main ref={main} className="min-h-0 flex-1 overflow-y-auto">
          <motion.div
            key={`${profile.id}-${view}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={cx('mx-auto w-full px-4 pt-6 pb-16 sm:px-6', view === 'plan' || view === 'share' ? 'max-w-5xl' : 'max-w-3xl')}
          >
            {view === 'reflect' && <Reflect go={go} />}
            {view === 'recognise' && <Recognise go={go} />}
            {view === 'grow' && <Grow go={go} />}
            {view === 'plan' && <Plan go={go} />}
            {view === 'ask' && <Ask onAsk={ask} fresh={fresh} />}
            {view === 'share' && <Share />}
            {view === 'finish' && <Finish go={go} />}
          </motion.div>
        </main>

        {(view === 'reflect' || view === 'ask') && (
          <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-3 sm:px-6">
            <Composer onSend={ask} />
            <p className="mt-1.5 text-center text-[11px] text-muted">Simulated replies built from this prototype’s data. Not connected to Gemini.</p>
          </div>
        )}
      </div>

      {privacy && <PrivacyDialog onClose={() => setPrivacy(false)} />}
    </div>
  )
}
