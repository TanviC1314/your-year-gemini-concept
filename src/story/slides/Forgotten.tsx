import { Plus } from 'lucide-react'
import { useState } from 'react'
import { AchievementCard } from '../../components/AchievementCard'
import { AchievementForm } from '../../components/AchievementForm'
import { useStore } from '../../state/store'
import { CATEGORIES, type Achievement } from '../../types'
import { Chip, Heading, Rise, UndoBar, type SlideProps } from '../parts'

export function Forgotten({ dark }: SlideProps) {
  const { visible, completed, removeAchievement } = useStore()
  const [filter, setFilter] = useState('All')
  /** `undefined` closed, `null` adding, otherwise editing. */
  const [editing, setEditing] = useState<Achievement | null | undefined>(undefined)

  // The easiest ones to forget come first.
  const ordered = [...completed].sort((a, b) => Number(b.overlooked ?? false) - Number(a.overlooked ?? false))
  const areas = CATEGORIES.filter((c) => completed.some((a) => a.category === c))
  const shown = ordered.filter((a) => filter === 'All' || a.category === filter)
  const inMotion = visible.filter((a) => a.status !== 'completed')

  const card = (item: Achievement, order: number) => (
    <Rise key={`${filter}-${item.id}`} order={order} className="min-w-0">
      <AchievementCard item={item} onEdit={() => setEditing(item)} onRemove={() => removeAchievement(item.id)} />
    </Rise>
  )

  return (
    <div>
      <Heading title="Achievements You Might Have Forgotten">Open a card for why it matters and its evidence. Correct or remove anything that is wrong.</Heading>

      <div className="mb-4 flex flex-wrap justify-center gap-2">
        {['All', ...areas].map((area) => (
          <Chip key={area} dark={dark} pressed={filter === area} onClick={() => setFilter(area)}>
            {area}
          </Chip>
        ))}
        <button type="button" onClick={() => setEditing(null)} className="flex items-center gap-1.5 rounded-full border border-current px-3.5 py-1.5 text-sm hover:bg-white/15">
          <Plus size={14} /> Add what Gemini missed
        </button>
      </div>

      <UndoBar />

      <div className="grid items-start gap-3 md:grid-cols-2">{shown.map(card)}</div>
      {shown.length === 0 && <p className="rounded-3xl bg-white p-5 text-center text-sm text-muted">Nothing here yet.</p>}

      {inMotion.length > 0 && (
        <>
          <h3 className="mt-8 mb-3 text-center text-sm font-medium opacity-85">Still in motion, so not counted as achievements</h3>
          <div className="grid items-start gap-3 md:grid-cols-2">{inMotion.map((item, i) => card(item, shown.length + i))}</div>
        </>
      )}

      {editing !== undefined && (
        <div className="text-ink">
          <AchievementForm item={editing} onClose={() => setEditing(undefined)} />
        </div>
      )}
    </div>
  )
}
