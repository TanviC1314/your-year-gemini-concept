import { motion } from 'framer-motion'
import { Clock, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, IconButton, Modal } from './ui'
import { CADENCES, newTask, progressOf, regenerate } from '../lib/plan'
import { cx, monthName, uid } from '../lib/util'
import { useStore } from '../state/store'
import { PLAN_CATEGORIES, type Cadence, type PlanCategory, type PlanGoal, type Task } from '../types'

const postponedLabel: Record<Cadence, string> = {
  milestones: 'Moved a month',
  weekly: 'Moved to next week',
  daily: 'Moved to tomorrow',
}

export function Bar({ percent, label }: { percent: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-panel-2">
      <motion.div className="gradient-fill h-full rounded-full" animate={{ width: `${percent}%` }} />
    </div>
  )
}

function TaskRow({
  task,
  order,
  cadence,
  onChange,
  onRemove,
}: {
  task: Task
  order: number
  cadence: Cadence
  onChange: (task: Task) => void
  onRemove: () => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const later = task.postponed > 0 && !task.done

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (draft?.trim()) onChange({ ...task, text: draft.trim(), own: true })
    setDraft(null)
  }

  if (draft !== null) {
    return (
      <li>
        <form onSubmit={save} className="flex gap-2 py-1">
          <input className="field" aria-label="Activity" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
          <Button small type="submit" variant="primary">Save</Button>
        </form>
      </li>
    )
  }

  return (
    <motion.li
      className="flex items-start gap-2.5 py-1.5"
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.15 + order * 0.08 }}
    >
      <input
        type="checkbox"
        className="mt-1 size-4 shrink-0"
        checked={task.done}
        onChange={() => onChange({ ...task, done: !task.done })}
        aria-label={`Mark “${task.text}” ${task.done ? 'not done' : 'done'}`}
      />
      <div className="min-w-0 flex-1">
        <p className={cx('text-sm', task.done && 'text-muted line-through', later && 'text-muted')}>
          {task.month && <span className="mr-1.5 font-medium">{monthName(task.month)}:</span>}
          {task.text}
        </p>
        {later && (
          <p className="text-xs text-amber">
            {postponedLabel[cadence]}{task.postponed > 1 && ` · ${task.postponed} times`}{' '}
            <button type="button" className="underline" onClick={() => onChange({ ...task, postponed: 0, month: task.month ? Math.max(1, task.month - task.postponed) : undefined })}>
              bring back
            </button>
          </p>
        )}
      </div>
      <div className="flex shrink-0">
        <IconButton
          className="size-7"
          label="Postpone"
          disabled={task.done || task.month === 12}
          onClick={() => onChange({ ...task, postponed: task.postponed + 1, month: task.month ? task.month + 1 : undefined })}
        >
          <Clock size={14} />
        </IconButton>
        <IconButton className="size-7" label="Edit activity" onClick={() => setDraft(task.text)}>
          <Pencil size={14} />
        </IconButton>
        <IconButton className="size-7" label="Remove activity" onClick={onRemove}>
          <X size={14} />
        </IconButton>
      </div>
    </motion.li>
  )
}

function AddTask({ cadence, onAdd }: { cadence: Cadence; onAdd: (task: Task) => void }) {
  const [text, setText] = useState('')
  const [month, setMonth] = useState(1)
  return (
    <form
      className="mt-2 flex gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (!text.trim()) return
        onAdd(newTask(text.trim(), { own: true, month: cadence === 'milestones' ? month : undefined }))
        setText('')
      }}
    >
      {cadence === 'milestones' && (
        <select aria-label="Milestone month" className="field w-24 shrink-0" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i} value={i + 1}>{monthName(i + 1).slice(0, 3)}</option>
          ))}
        </select>
      )}
      <input className="field" aria-label="New activity" placeholder="Add an activity" value={text} onChange={(e) => setText(e.target.value)} />
      <IconButton type="submit" label="Add activity" className="bg-panel">
        <Plus size={16} />
      </IconButton>
    </form>
  )
}

export function GoalCard({ goal }: { goal: PlanGoal }) {
  const { profile, update } = useStore()
  const [cadence, setCadence] = useState<Cadence>('milestones')
  const [draft, setDraft] = useState<string | null>(null)
  const { done, total, percent } = progressOf([goal])

  const change = (next: PlanGoal) => update((s) => ({ plan: s.plan.map((g) => (g.id === next.id ? next : g)) }))
  const setList = (list: Task[]) => change({ ...goal, [cadence]: list })
  const tasks = cadence === 'milestones' ? [...goal.milestones].sort((a, b) => (a.month ?? 0) - (b.month ?? 0)) : goal[cadence]

  return (
    <article className="rounded-3xl bg-white p-5 text-ink shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="gradient-text w-fit text-xs font-semibold tracking-wide uppercase">{goal.category} · suggestion</p>
          {draft === null ? (
            <h3 className="mt-1 text-lg leading-snug">{goal.title}</h3>
          ) : (
            <form
              className="mt-1 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                if (draft.trim()) change({ ...goal, title: draft.trim(), own: true })
                setDraft(null)
              }}
            >
              <input className="field" aria-label="Goal title" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
              <Button small type="submit" variant="primary">Save</Button>
            </form>
          )}
          <p className="mt-1 text-xs text-muted">{goal.basis}</p>
        </div>
        <div className="flex shrink-0">
          <IconButton label="Edit goal" onClick={() => setDraft(goal.title)}>
            <Pencil size={15} />
          </IconButton>
          <IconButton label="Suggest something else" onClick={() => change(regenerate(goal, profile.plans))}>
            <RefreshCw size={15} />
          </IconButton>
          <IconButton label="Remove goal" onClick={() => update((s) => ({ plan: s.plan.filter((g) => g.id !== goal.id) }))}>
            <Trash2 size={15} />
          </IconButton>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1"><Bar percent={percent} label={`${goal.title} progress`} /></div>
        <span className="text-xs text-muted">{done}/{total}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1 rounded-full bg-panel p-1">
        {CADENCES.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={cadence === c.id}
            onClick={() => setCadence(c.id)}
            className={cx('flex-1 rounded-full px-2 py-1.5 text-xs whitespace-nowrap', cadence === c.id && 'bg-white font-medium shadow-sm')}
          >
            {c.label}
          </button>
        ))}
      </div>

      <ul className="mt-2">
        {tasks.map((task, order) => (
          <TaskRow
            key={`${cadence}-${task.id}`}
            order={order}
            task={task}
            cadence={cadence}
            onChange={(next) => setList(goal[cadence].map((t) => (t.id === next.id ? next : t)))}
            onRemove={() => setList(goal[cadence].filter((t) => t.id !== task.id))}
          />
        ))}
        {tasks.length === 0 && <li className="py-2 text-sm text-muted">No activities. Add one below.</li>}
      </ul>
      <AddTask key={cadence} cadence={cadence} onAdd={(task) => setList([...goal[cadence], task])} />
    </article>
  )
}

export function NewGoal({ onClose }: { onClose: () => void }) {
  const { update } = useStore()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<PlanCategory>('Personal')
  return (
    <Modal title="Add your own goal" onClose={onClose}>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault()
          if (!title.trim()) return
          update((s) => ({
            plan: [...s.plan, { id: uid(), category, title: title.trim(), basis: 'Added by you.', variant: 0, milestones: [], weekly: [], daily: [], own: true }],
          }))
          onClose()
        }}
      >
        <input className="field" aria-label="Goal" placeholder="What would you like to do?" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus required />
        <select className="field" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value as PlanCategory)}>
          {PLAN_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit">Add goal</Button>
        </div>
      </form>
    </Modal>
  )
}

