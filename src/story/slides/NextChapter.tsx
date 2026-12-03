import { AnimatePresence, motion } from 'framer-motion'
import { Plus, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Bar, GoalCard, NewGoal } from '../../components/Roadmap'
import { Button } from '../../components/ui'
import { progressOf, regenerate } from '../../lib/plan'
import { PLAN_YEAR } from '../../lib/util'
import { useStore } from '../../state/store'
import { PLAN_CATEGORIES, type PlanCategory } from '../../types'
import { Chip, Heading, Rise, type SlideProps } from '../parts'

export function NextChapter({ dark }: SlideProps) {
  const { profile, state, update } = useStore()
  const [filter, setFilter] = useState<PlanCategory | 'All'>('Career')
  const [adding, setAdding] = useState(false)
  const overall = progressOf(state.plan)
  const shown = state.plan.filter((g) => filter === 'All' || g.category === filter)

  return (
    <div>
      <Heading kicker={`Your ${PLAN_YEAR} roadmap`} title="Your Next Chapter">
        Suggestions drawn from this year, in months, weeks and days. Nothing is done until you tick it.
      </Heading>

      <Rise className="rounded-3xl bg-white p-4 shadow-lg">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">
            <span className="text-3xl font-medium">{overall.percent}%</span> · {overall.done} of {overall.total} activities done
          </p>
          <div className="flex flex-wrap gap-2">
            <Button small onClick={() => update((s) => ({ plan: s.plan.map((g) => (g.own ? g : regenerate(g, profile.plans))) }))}>
              <RefreshCw size={14} /> Regenerate all
            </Button>
            <Button small variant="primary" onClick={() => setAdding(true)}>
              <Plus size={14} /> Add goal
            </Button>
          </div>
        </div>
        <Bar percent={overall.percent} label="Overall progress" />
        <p className="mt-2 text-xs text-muted">Regenerating keeps what you ticked or wrote. Suggestions are prewritten for this prototype.</p>
      </Rise>

      <div className="my-4 flex flex-wrap justify-center gap-2">
        {([...PLAN_CATEGORIES, 'All'] as const).map((category) => (
          <Chip key={category} dark={dark} pressed={filter === category} onClick={() => setFilter(category)}>
            {category}
          </Chip>
        ))}
      </div>

      <div className={shown.length > 1 ? 'grid items-start gap-3 lg:grid-cols-2' : 'mx-auto max-w-2xl space-y-3'}>
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((goal) => (
            <motion.div key={goal.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="min-w-0">
              <GoalCard goal={goal} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {shown.length === 0 && <p className="rounded-3xl bg-white p-5 text-center text-sm text-muted">No goals here. Add one when you are ready.</p>}

      {adding && <NewGoal onClose={() => setAdding(false)} />}
    </div>
  )
}
