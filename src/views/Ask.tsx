import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Sparkle, evidenceLabel, Modal, StatusChip } from '../components/ui'
import { SUGGESTED_QUESTIONS } from '../lib/answers'
import { monthName } from '../lib/util'
import { useStore } from '../state/store'
import type { Achievement, ChatMessage } from '../types'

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

export function Ask({ onAsk, fresh }: { onAsk: (question: string) => void; fresh: string | null }) {
  const { profile, state, visible } = useStore()
  const still = useReducedMotion()
  const [open, setOpen] = useState<Achievement | null>(null)
  const end = useRef<HTMLDivElement>(null)
  // Braces matter: some browsers return a Promise from scrollIntoView, which an effect must not return.
  const scroll = useRef(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }).current

  useEffect(() => {
    scroll()
  }, [state.chat.length, scroll])

  const refsFor = (message: ChatMessage) => visible.filter((a) => message.refs?.includes(a.id))

  return (
    <div className="flex flex-col gap-6">
      {state.chat.length === 0 && (
        <div className="pt-10 text-center">
          <h1 className="gradient-text mx-auto w-fit text-4xl font-medium sm:text-5xl">Ask about your year</h1>
          <p className="mt-3 text-sm text-muted">{profile.notice}</p>
        </div>
      )}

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

      <div className="flex flex-wrap justify-center gap-2">
        {SUGGESTED_QUESTIONS.map((question) => (
          <button key={question} type="button" onClick={() => onAsk(question)} className="rounded-2xl bg-panel px-4 py-2.5 text-sm hover:bg-hover">
            {question}
          </button>
        ))}
      </div>
      <div ref={end} />

      {open && (
        <Modal title={open.title} onClose={() => setOpen(null)}>
          <div className="flex items-center gap-2 text-xs text-muted">
            <StatusChip status={open.status} /> {monthName(open.month)}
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
    </div>
  )
}
