import { useState, type FormEvent, type ReactNode } from 'react'
import { MONTHS, uid } from '../lib/util'
import { useStore } from '../state/store'
import { CATEGORIES, type Achievement, type Category, type Status } from '../types'
import { Button, Modal, statusLabel } from './ui'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted">{label}</span>
      {children}
    </label>
  )
}

/** Adds a missed achievement, or corrects an existing one. */
export function AchievementForm({ item, onClose }: { item: Achievement | null; onClose: () => void }) {
  const { saveAchievement } = useStore()
  const [title, setTitle] = useState(item?.title ?? '')
  const [what, setWhat] = useState(item?.what ?? '')
  const [why, setWhy] = useState(item?.why ?? '')
  const [category, setCategory] = useState<Category>(item?.category ?? 'Personal')
  const [status, setStatus] = useState<Status>(item?.status ?? 'completed')
  const [month, setMonth] = useState(item?.month ? String(item.month) : '')
  const [sensitive, setSensitive] = useState(item?.sensitive ?? false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) return
    const note = { kind: 'user' as const, text: item ? 'You corrected this entry.' : 'You added this entry yourself.' }
    saveAchievement({
      ...item,
      id: item?.id ?? uid(),
      title: title.trim(),
      what: what.trim() || title.trim(),
      why: why.trim() || 'You chose to remember it.',
      category,
      status,
      month: month ? Number(month) : null,
      sampleMonth: item?.sampleMonth && Number(month) === item.month,
      sensitive,
      edited: Boolean(item),
      evidence: [...(item?.evidence.filter((e) => e.kind !== 'user') ?? []), note],
    })
    onClose()
  }

  return (
    <Modal title={item ? 'Edit or correct' : 'Add something Gemini missed'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Title">
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={90} autoFocus />
        </Field>
        <Field label="What happened">
          <textarea className="field" rows={2} value={what} onChange={(e) => setWhat(e.target.value)} maxLength={300} />
        </Field>
        <Field label="Why it matters (optional)">
          <textarea className="field" rows={2} value={why} onChange={(e) => setWhy(e.target.value)} maxLength={300} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Status">
            <select className="field" value={status} onChange={(e) => setStatus(e.target.value as Status)}>
              {(Object.keys(statusLabel) as Status[]).map((s) => (
                <option key={s} value={s}>{statusLabel[s]}</option>
              ))}
            </select>
          </Field>
          <Field label="Area">
            <select className="field" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Month (if you know it)">
            <select className="field" value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="">Not given</option>
              {MONTHS.map((name, i) => (
                <option key={name} value={i + 1}>{name}</option>
              ))}
            </select>
          </Field>
        </div>
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" checked={sensitive} onChange={(e) => setSensitive(e.target.checked)} />
          Sensitive: keep it out of shared recaps by default
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit">{item ? 'Save changes' : 'Add to my year'}</Button>
        </div>
      </form>
    </Modal>
  )
}
