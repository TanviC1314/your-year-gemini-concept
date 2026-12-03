import { MessageCircle } from 'lucide-react'
import { PLAN_YEAR } from '../../lib/util'
import { useStore } from '../../state/store'
import { Heading, Rise, type SlideProps } from '../parts'

/** A view-only glance ahead. Anything more happens in the chat. */
export function NextChapter({ discuss }: SlideProps) {
  const { state } = useStore()

  return (
    <div>
      <Heading kicker={`${PLAN_YEAR} highlights`} title="Your Next Chapter">
        Directions suggested from your year. Tap one to talk it through in chat.
      </Heading>

      <ol className="mx-auto max-w-xl border-l-2 border-ink/20">
        {state.plan.map((goal, i) => (
          <li key={goal.id} className="relative pl-6">
            <span aria-hidden className="gradient-fill absolute top-1/2 -left-[7px] size-3 -translate-y-1/2 rounded-full" />
            <Rise order={i * 2}>
              <button type="button" onClick={() => discuss(`Tell me more about: ${goal.title}`)} className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-white/70">
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold tracking-wide uppercase opacity-60">{goal.category}</span>
                  <span className="block text-lg leading-snug font-medium">{goal.title}</span>
                </span>
                <MessageCircle size={18} className="shrink-0 opacity-50 group-hover:opacity-100" />
              </button>
            </Rise>
          </li>
        ))}
      </ol>

      <div className="mt-6 text-center">
        <button type="button" onClick={() => discuss(`Let’s discuss my ${PLAN_YEAR} roadmap`)} className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white hover:bg-ink/90">
          <MessageCircle size={17} /> Discuss in chat
        </button>
      </div>
    </div>
  )
}
