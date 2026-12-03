import { ArrowRight, Plus, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { AchievementCard } from '../components/AchievementCard'
import { AchievementForm } from '../components/AchievementForm'
import { Button, Reveal, SectionTitle } from '../components/ui'
import { cx } from '../lib/util'
import { useStore } from '../state/store'
import type { Achievement, View } from '../types'

const FILTERS = [
  { id: 'all', label: 'All completed', test: () => true },
  { id: 'missed', label: 'You may have forgotten', test: (a: Achievement) => Boolean(a.overlooked) },
  { id: 'study', label: 'Study and career', test: (a: Achievement) => a.category === 'Academic' || a.category === 'Career' },
  { id: 'build', label: 'Projects and skills', test: (a: Achievement) => a.category === 'Project' || a.category === 'Skills' },
  { id: 'personal', label: 'Personal', test: (a: Achievement) => a.category === 'Personal' },
]

export function Recognise({ go }: { go: (view: View) => void }) {
  const { visible, completed, removedItems, removeAchievement, restoreAchievement } = useStore()
  const [filter, setFilter] = useState('all')
  /** `undefined` closed, `null` adding, otherwise editing. */
  const [editing, setEditing] = useState<Achievement | null | undefined>(undefined)

  const test = FILTERS.find((f) => f.id === filter)!.test
  const shown = completed.filter(test)
  const inMotion = visible.filter((a) => a.status !== 'completed')
  const lastRemoved = removedItems.at(-1)

  const card = (item: Achievement) => (
    <Reveal key={item.id}>
      <AchievementCard item={item} onEdit={() => setEditing(item)} onRemove={() => removeAchievement(item.id)} />
    </Reveal>
  )

  return (
    <div className="space-y-10">
      <section>
        <SectionTitle eyebrow="Recognise" title="Achievements you may have forgotten">
          Open a card to see why it matters and where it came from. If something is wrong, correct or remove it.
        </SectionTitle>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cx(
                'rounded-full border px-3.5 py-1.5 text-sm',
                filter === f.id ? 'border-transparent bg-blue-wash' : 'border-line hover:bg-panel',
              )}
            >
              {f.label}
            </button>
          ))}
          <Button small variant="primary" className="sm:ml-auto" onClick={() => setEditing(null)}>
            <Plus size={14} /> Add what Gemini missed
          </Button>
        </div>

        {lastRemoved && (
          <div role="status" className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-panel px-4 py-2.5 text-sm">
            <span className="truncate">Removed “{lastRemoved.title}”</span>
            <Button small onClick={() => restoreAchievement(lastRemoved.id)}>
              <Undo2 size={14} /> Undo
            </Button>
          </div>
        )}

        <div className="space-y-3">
          {shown.map(card)}
          {shown.length === 0 && <p className="rounded-3xl bg-panel p-5 text-sm text-muted">Nothing in this group yet.</p>}
        </div>
      </section>

      {inMotion.length > 0 && (
        <section>
          <SectionTitle title="Still in motion">
            Ongoing activities and plans. They are not counted as achievements and cannot be shared as them.
          </SectionTitle>
          <div className="space-y-3">{inMotion.map(card)}</div>
        </section>
      )}

      <div className="flex justify-center">
        <Button variant="primary" onClick={() => go('grow')}>
          See how you grew <ArrowRight size={16} />
        </Button>
      </div>

      {editing !== undefined && <AchievementForm item={editing} onClose={() => setEditing(undefined)} />}
    </div>
  )
}
