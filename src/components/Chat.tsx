import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { SUGGESTED_QUESTIONS } from '../lib/answers'
import { monthName, realMonth, REVIEW_YEAR } from '../lib/util'
import { useStore } from '../state/store'
import type { Achievement, ChatMessage } from '../types'
import { Composer } from './Composer'
import { evidenceLabel, Modal, Sparkle, StatusChip } from './ui'

/** Reveals a new reply a few words at a time. */
function Typed({ text, animate, onStep }: { text: string; animate: boolean; onStep: () => void }) {
  const words = text.split(/(?<=\s)/)
  const [count, setCount] = useState(animate ? 0 : words.length)

  useEffect(() => {
    if (count >= words.length) return
    const timer = window.setTimeout(() => {
      setCount((c) => c + 3)
      onStep()
    }, 35)
    return () => window.clearTimeout(timer)
  }, [count, words.length, onStep])

  return <p className="whitespace-pre-wrap">{words.slice(0, count).join('')}</p>
}

interface Props {
  onAsk: (question: string) => void
  onOpenStory: () => void
  fresh: string | null
}

/** Gemini's home: a greeting and composer, which becomes the conversation once something is asked. */
export function Chat({ onAsk, onOpenStory, fresh }: Props) {
  const { profile, state, visible } = useStore()
  const still = useReducedMotion()
  const [open, setOpen] = useState<Achievement | null>(null)
  const end = useRef<HTMLDivElement>(null)
  // Braces matter: some browsers return a Promise from scrollIntoView, which an effect must not return.
  const scroll = useRef(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }).current
  const empty = state.chat.length === 0

  useEffect(() => {
    if (!empty) scroll()
  }, [state.chat.length, empty, scroll])

  const refsFor = (message: ChatMessage) => visible.filter((a) => message.refs?.includes(a.id))

  const chips = (
    <div className="flex flex-wrap justify-center gap-2">
      {SUGGESTED_QUESTIONS.map((question) => (
        <button key={question} type="button" onClick={() => onAsk(question)} className="rounded-full bg-panel px-4 py-2 text-sm hover:bg-hover">
          {question}
        </button>
      ))}
    </div>
  )

  const composer = (
    <>
      <Composer onSend={onAsk} />
      <p className="mt-1.5 text-center text-[11px] text-muted">Simulated replies built from this prototype’s data. Not connected to Gemini.</p>
    </>
  )

  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto">
        {empty ? (
          <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-4 py-8 sm:px-6">
            <h1 className="gradient-text mx-auto w-fit text-center text-4xl font-medium tracking-tight sm:text-5xl">Hello, {profile.name}</h1>
            <p className="mt-2 text-center text-xl text-muted sm:text-2xl">Where should we start?</p>

            <motion.button
              type="button"
              onClick={onOpenStory}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.015 }}
              className="story-card mt-8 flex w-full items-center gap-4 overflow-hidden rounded-3xl p-5 text-left text-white sm:p-6"
            >
              <Sparkle size={34} className="rounded-full bg-white p-1.5" />
              <span className="min-w-0 flex-1">
                <span className="block text-xl font-medium sm:text-2xl">Your Year in Review</span>
                <span className="block text-sm text-white/85">Your {REVIEW_YEAR} story, one slide at a time</span>
              </span>
              <ArrowRight size={22} className="shrink-0" />
            </motion.button>

            <div className="mt-6">{composer}</div>
            <div className="mt-5">{chips}</div>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
            <div className="space-y-6" aria-live="polite">
              {state.chat.map((message) =>
                message.role === 'user' ? (
                  <p key={message.id} className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-tr-md bg-panel-2 px-4 py-2.5 text-[15px]">
                    {message.text}
                  </p>
                ) : (
                  <motion.div key={message.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                    <Sparkle size={22} className="mt-0.5" />
                    <div className="min-w-0 flex-1 text-[15px] leading-relaxed">
                      <Typed text={message.text} animate={message.id === fresh && !still} onStep={scroll} />
                      {refsFor(message).length > 0 && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="text-xs text-muted">Based on</span>
                          {refsFor(message).map((a) => (
                            <button key={a.id} type="button" onClick={() => setOpen(a)} className="rounded-full border border-line px-3 py-1 text-xs hover:bg-panel">
                              {a.title}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ),
              )}
            </div>
            {chips}
            <div ref={end} />
          </div>
        )}
      </main>

      {!empty && <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-3 sm:px-6">{composer}</div>}

      {open && (
        <Modal title={open.title} onClose={() => setOpen(null)}>
          <div className="flex items-center gap-2 text-xs text-muted">
            <StatusChip status={open.status} /> {realMonth(open) && monthName(open.month)}
          </div>
          <p className="mt-3 text-sm">{open.what}</p>
          {open.evidence.map((e) => (
            <figure key={e.text} className="mt-3 rounded-2xl bg-panel p-3.5">
              <figcaption className="text-xs text-muted">{evidenceLabel[e.kind]}</figcaption>
              <blockquote className="mt-1 text-sm">{e.text}</blockquote>
            </figure>
          ))}
        </Modal>
      )}
    </>
  )
}
