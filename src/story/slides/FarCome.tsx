import { Check, CircleDashed, X } from 'lucide-react'
import { Editable } from '../../components/Editable'
import { IconButton } from '../../components/ui'
import { cx } from '../../lib/util'
import { useStore } from '../../state/store'
import type { Challenge, Goal } from '../../types'
import { Heading, Rise } from '../parts'

export function FarCome() {
  const { profile, state, visible, skills, update } = useStore()
  const sourced = (id?: string) => !id || visible.some((a) => a.id === id)
  const goals = state.goals.filter((g) => sourced(g.achievementId))
  const challenges = state.challenges.filter((c) => sourced(c.achievementId))

  const goal = (id: string, change: Partial<Goal>) => update((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...change } : g)) }))
  const challenge = (id: string, change: Partial<Challenge>) =>
    update((s) => ({ challenges: s.challenges.map((c) => (c.id === id ? { ...c, ...change } : c)) }))

  return (
    <div>
      <Heading title="Look How Far You’ve Come">
        {profile.id === 'personal' ? 'Goals and challenges are read from your details. Correct or remove any that are wrong.' : 'Taken from Sam’s illustrative conversations.'}
      </Heading>

      <ul className="flex flex-wrap justify-center gap-2" aria-label="Skills">
        {skills.map((skill, i) => (
          <li key={skill.name}>
            <Rise order={i} className="rounded-2xl bg-white/15 px-4 py-2 text-center backdrop-blur">
              <p className="font-medium">{skill.name}</p>
              <p className="text-xs opacity-75">{skill.note}</p>
            </Rise>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section>
          <h3 className="mb-3 text-sm font-semibold tracking-wide uppercase opacity-70">Earlier goals, later progress</h3>
          <div className="space-y-3">
            {goals.map((item, i) => (
              <Rise key={item.id} order={3 + i} className="rounded-3xl bg-white p-4 text-ink shadow-lg">
                <p className="text-xs text-muted">Earlier goal</p>
                <p className="text-sm"><Editable value={item.earlier} label="goal" onSave={(earlier) => goal(item.id, { earlier })} /></p>
                <p className="mt-2 text-xs text-muted">Where it stands</p>
                <p className="text-base font-medium"><Editable value={item.later} label="progress" onSave={(later) => goal(item.id, { later })} /></p>
                <div className="mt-2 flex items-center justify-between">
                  <button
                    type="button"
                    aria-pressed={item.reached}
                    onClick={() => goal(item.id, { reached: !item.reached })}
                    className={cx('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium', item.reached ? 'bg-green-wash text-green' : 'bg-amber-wash text-amber')}
                  >
                    {item.reached ? <Check size={13} /> : <CircleDashed size={13} />}
                    {item.reached ? 'Reached' : 'In progress'}
                  </button>
                  <IconButton label="Remove this goal" onClick={() => update((s) => ({ goals: s.goals.filter((g) => g.id !== item.id) }))}>
                    <X size={15} />
                  </IconButton>
                </div>
              </Rise>
            ))}
            {goals.length === 0 && <p className="text-sm opacity-75">No goals listed.</p>}
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-sm font-semibold tracking-wide uppercase opacity-70">Challenges, then progress</h3>
          <div className="space-y-3">
            {challenges.map((item, i) => (
              <Rise key={item.id} order={6 + i} className="rounded-3xl bg-white p-4 text-ink shadow-lg">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm text-muted">{item.challenge}</p>
                  <IconButton label="Remove this challenge" className="-mt-2 -mr-2" onClick={() => update((s) => ({ challenges: s.challenges.filter((c) => c.id !== item.id) }))}>
                    <X size={15} />
                  </IconButton>
                </div>
                <p className="mt-1 text-lg leading-snug"><Editable value={item.progress} label="progress" onSave={(progress) => challenge(item.id, { progress })} /></p>
              </Rise>
            ))}
            {challenges.length === 0 && <p className="text-sm opacity-75">No challenges listed.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}
