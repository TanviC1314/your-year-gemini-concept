import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Settings, SquarePen } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Chat } from './components/Chat'
import { PrivacyDialog } from './components/PrivacyDialog'
import { IconButton, Sparkle } from './components/ui'
import { answer } from './lib/answers'
import { cx, uid } from './lib/util'
import { useStore } from './state/store'
import { Story } from './story/Story'

/** The story is the one feature; `#year` links straight to it. */
const STORY_HASH = '#year'

export default function App() {
  const { profile, state, visible, skills, update } = useStore()
  const [storyOpen, setStoryOpen] = useState(() => window.location.hash === STORY_HASH)
  const [drawer, setDrawer] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [settings, setSettings] = useState(false)
  const [fresh, setFresh] = useState<string | null>(null)

  useEffect(() => {
    // Keeps the browser's Back button in step with the story.
    const sync = () => setStoryOpen(window.location.hash === STORY_HASH)
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  const openStory = () => {
    setDrawer(false)
    window.location.hash = STORY_HASH
    setStoryOpen(true)
  }

  const closeStory = useCallback(() => {
    window.history.pushState(null, '', window.location.pathname + window.location.search)
    setStoryOpen(false)
  }, [])

  const ask = (question: string) => {
    const challenges = state.challenges.filter((c) => !c.achievementId || visible.some((a) => a.id === c.achievementId))
    const reply = answer(question, { skills, visible, challenges, plan: state.plan })
    const id = uid()
    setFresh(id)
    update((s) => ({
      chat: [...s.chat, { id: uid(), role: 'user', text: question }, { id, role: 'assistant', ...reply }],
    }))
  }

  const discuss = (question: string) => {
    closeStory()
    ask(question)
  }

  const questions = state.chat.filter((m) => m.role === 'user').slice(-5).reverse()
  const row = 'flex h-10 w-full items-center gap-3 rounded-full px-3.5 text-left text-sm'

  const sidebar = (
    <div className="flex h-full w-68 flex-col bg-panel p-3">
      <button
        type="button"
        onClick={() => {
          setFresh(null)
          update(() => ({ chat: [] }))
          setDrawer(false)
        }}
        className="mt-1 flex w-fit items-center gap-3 rounded-full bg-panel-2 py-2.5 pr-5 pl-4 text-sm hover:bg-hover"
      >
        <SquarePen size={17} /> New chat
      </button>

      <button type="button" onClick={openStory} className={cx(row, 'mt-5', storyOpen ? 'bg-blue-wash font-medium' : 'hover:bg-hover')}>
        <Sparkle size={17} />
        Your Year in Review
      </button>

      <div className="mt-5 min-h-0 flex-1 overflow-y-auto">
        {questions.length > 0 && (
          <>
            <p className="px-3.5 pb-1.5 text-xs font-semibold text-muted">Recent</p>
            {questions.map((q) => (
              <button key={q.id} type="button" onClick={() => setDrawer(false)} className="block w-full truncate rounded-full px-3.5 py-2 text-left text-sm hover:bg-hover">
                {q.text}
              </button>
            ))}
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          setDrawer(false)
          setSettings(true)
        }}
        className={cx(row, 'hover:bg-hover')}
      >
        <Settings size={17} /> Settings and data
      </button>
    </div>
  )

  return (
    <>
      <div className="flex h-dvh" inert={storyOpen}>
        <aside className={cx('hidden shrink-0', !collapsed && 'lg:block')}>{sidebar}</aside>

        <AnimatePresence>
          {drawer && (
            <div className="fixed inset-0 z-30 lg:hidden" onKeyDown={(e) => e.key === 'Escape' && setDrawer(false)}>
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
            <span className="text-xl text-ink-soft">Gemini</span>
            <span className="ml-auto truncate rounded-full border border-line px-3 py-1 text-xs text-muted">
              <span className="sm:hidden">Concept · not Google</span>
              <span className="hidden sm:inline">Independent concept · not a Google product</span>
            </span>
            <button
              type="button"
              aria-label="Settings and data"
              onClick={() => setSettings(true)}
              className="gradient-fill ml-1 flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white"
            >
              {profile.name[0]}
            </button>
          </header>

          <Chat onAsk={ask} onOpenStory={openStory} fresh={fresh} />
        </div>
      </div>

      <AnimatePresence>{storyOpen && <Story key={profile.id} onClose={closeStory} onDiscuss={discuss} />}</AnimatePresence>

      {settings && <PrivacyDialog onClose={() => setSettings(false)} />}
    </>
  )
}
