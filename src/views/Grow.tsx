import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, CircleDashed, Pencil, X } from 'lucide-react'
import { useState } from 'react'
import { Button, IconButton, Reveal, SectionTitle, StatusChip } from '../components/ui'
import { cx, MONTHS, monthName, monthShort, REVIEW_YEAR } from '../lib/util'
import { useStore } from '../state/store'
import type { Achievement, View } from '../types'

/** One line of text that can be corrected in place. */
function Editable({ value, label, onSave }: { value: string; label: string; onSave: (value: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  if (draft === null) {
    return (
      <span className="group inline">
        {value}{' '}
        <button type="button" aria-label={`Correct ${label}`} onClick={() => setDraft(value)} className="align-middle text-muted hover:text-blue">
          <Pencil size={13} />
        </button>
      </span>
    )
  }
  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (draft.trim()) onSave(draft.trim())
        setDraft(null)
      }}
    >
      <input className="field" aria-label={label} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
      <Button small type="submit" variant="primary">Save</Button>
    </form>
  )
}

export function Grow({ go }: { go: (view: View) => void }) {
  const { profile, state, visible, skills, update, saveAchievement } = useStore()
  const dated = visible.filter((a) => a.month)
  const undated = visible.filter((a) => !a.month)
  const [month, setMonth] = useState<number | null>(() => dated[0]?.month ?? null)
  const inMonth = dated.filter((a) => a.month === month)
  const projects = visible.filter((a) => a.category === 'Project' || a.category === 'Career')
  const shownIds = new Set(visible.map((a) => a.id))
  const sourced = (id?: string) => !id || shownIds.has(id)

  const place = (item: Achievement, value: number) => {
    saveAchievement({
      ...item,
      month: value,
      evidence: [...item.evidence.filter((e) => e.kind !== 'user'), { kind: 'user', text: `You placed this in ${monthName(value)}.` }],
    })
    setMonth(value)
  }

  return (
    <div className="space-y-12">
      <section>
        <SectionTitle eyebrow="Grow" title={`Month by month through ${REVIEW_YEAR}`}>
          Select a month. A dot means something happened then.
        </SectionTitle>
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12" role="group" aria-label="Months">
          {MONTHS.map((name, i) => {
            const count = dated.filter((a) => a.month === i + 1).length
            const selected = month === i + 1
            return (
              <button
                key={name}
                type="button"
                aria-pressed={selected}
                aria-label={`${name}, ${count} ${count === 1 ? 'entry' : 'entries'}`}
                onClick={() => setMonth(i + 1)}
                className={cx('flex flex-col items-center gap-2 rounded-2xl py-3 text-xs', selected ? 'bg-blue-wash font-semibold' : 'hover:bg-panel')}
              >
                {monthShort(i + 1)}
                <span className={cx('size-2.5 rounded-full', count ? 'gradient-fill' : 'bg-line-strong/50')} />
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={month ?? 'none'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 rounded-3xl bg-panel p-5">
            {month === null ? (
              <p className="text-sm text-muted">No months were given, so none are guessed. Place an entry below if you know when it happened.</p>
            ) : (
              <>
                <p className="text-sm font-semibold">{monthName(month)}</p>
                {inMonth.length === 0 && <p className="mt-1 text-sm text-muted">Nothing recorded this month.</p>}
                <ul className="mt-2 space-y-2">
                  {inMonth.map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <StatusChip status={a.status} /> {a.title}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {undated.length > 0 && (
          <details className="mt-3 rounded-3xl border border-line p-5" open={dated.length === 0}>
            <summary className="text-sm font-medium">Without a month ({undated.length})</summary>
            <ul className="mt-3 space-y-2">
              {undated.map((a) => (
                <li key={a.id} className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
                  <span>{a.title}</span>
                  <select aria-label={`Month for ${a.title}`} className="field sm:w-40" value="" onChange={(e) => place(a, Number(e.target.value))}>
                    <option value="" disabled>Add month</option>
                    {MONTHS.map((name, i) => (
                      <option key={name} value={i + 1}>{name}</option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section>
        <SectionTitle title="Earlier goals, later progress">
          {profile.id === 'personal' ? 'These goals are read from your details. Correct or remove any that are wrong.' : 'Taken from Sam’s illustrative conversations.'}
        </SectionTitle>
        <ul className="space-y-3">
          {state.goals.filter((g) => sourced(g.achievementId)).map((goal) => (
            <li key={goal.id}>
              <Reveal className="grid items-center gap-3 rounded-3xl border border-line p-4 md:grid-cols-[1fr_auto_1fr_auto]">
                <div>
                  <p className="text-xs text-muted">Earlier goal</p>
                  <p className="text-sm"><Editable value={goal.earlier} label="goal" onSave={(earlier) => update((s) => ({ goals: s.goals.map((g) => (g.id === goal.id ? { ...g, earlier } : g)) }))} /></p>
                </div>
                <ArrowRight size={18} className="hidden text-muted md:block" />
                <div>
                  <p className="text-xs text-muted">Where it stands</p>
                  <p className="text-sm"><Editable value={goal.later} label="progress" onSave={(later) => update((s) => ({ goals: s.goals.map((g) => (g.id === goal.id ? { ...g, later } : g)) }))} /></p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-pressed={goal.reached}
                    onClick={() => update((s) => ({ goals: s.goals.map((g) => (g.id === goal.id ? { ...g, reached: !g.reached } : g)) }))}
                    className={cx('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium', goal.reached ? 'bg-green-wash text-green' : 'bg-amber-wash text-amber')}
                  >
                    {goal.reached ? <Check size={13} /> : <CircleDashed size={13} />}
                    {goal.reached ? 'Reached' : 'In progress'}
                  </button>
                  <IconButton label="Remove this goal" onClick={() => update((s) => ({ goals: s.goals.filter((g) => g.id !== goal.id) }))}>
                    <X size={15} />
                  </IconButton>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionTitle title="Challenges, then progress">Remove any that did not feel like a challenge to you.</SectionTitle>
        <div className="grid gap-3 md:grid-cols-2">
          {state.challenges.filter((c) => sourced(c.achievementId)).map((c) => (
            <Reveal key={c.id} className="rounded-3xl bg-panel p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-muted">{c.challenge}</p>
                <IconButton label="Remove this challenge" className="-mt-2 -mr-2" onClick={() => update((s) => ({ challenges: s.challenges.filter((x) => x.id !== c.id) }))}>
                  <X size={15} />
                </IconButton>
              </div>
              <p className="mt-2 text-lg"><Editable value={c.progress} label="progress" onSave={(progress) => update((s) => ({ challenges: s.challenges.map((x) => (x.id === c.id ? { ...x, progress } : x)) }))} /></p>
            </Reveal>
          ))}
          {state.challenges.length === 0 && <p className="text-sm text-muted">No challenges listed.</p>}
        </div>
      </section>

      <section className="grid gap-10 md:grid-cols-2">
        <div>
          <SectionTitle title="Skills learned and used" />
          <ul className="divide-y divide-line">
            {skills.map((s) => (
              <li key={s.name} className="flex justify-between gap-3 py-2.5 text-sm">
                <span className="font-medium">{s.name}</span>
                <span className="text-right text-muted">{s.note}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionTitle title="Projects and pursuits" />
          <ul className="space-y-2">
            {projects.map((a) => (
              <li key={a.id} className="rounded-2xl border border-line p-3.5">
                <StatusChip status={a.status} />
                <p className="mt-1.5 text-sm">{a.title}</p>
              </li>
            ))}
            {projects.length === 0 && <li className="text-sm text-muted">Nothing here yet.</li>}
          </ul>
        </div>
      </section>

      <div className="flex justify-center">
        <Button variant="primary" onClick={() => go('plan')}>
          Plan your next chapter <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  )
}
