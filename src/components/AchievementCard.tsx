import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Pencil, Quote, Trash2 } from 'lucide-react'
import { useId, useState } from 'react'
import { cx, monthName } from '../lib/util'
import type { Achievement } from '../types'
import { Button, evidenceLabel, StatusChip } from './ui'

interface Props {
  item: Achievement
  onEdit: () => void
  onRemove: () => void
}

export function AchievementCard({ item, onEdit, onRemove }: Props) {
  const [open, setOpen] = useState(false)
  const panel = useId()

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-white transition-shadow hover:shadow-md">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-3 p-5 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted">
            <StatusChip status={item.status} />
            <span>{item.category}</span>
            <span aria-hidden>·</span>
            <span>{monthName(item.month)}</span>
            {item.overlooked && <span className="gradient-text font-semibold">Easy to miss</span>}
          </span>
          <span className="block text-lg leading-snug">{item.title}</span>
          <span className="mt-1.5 block text-sm text-ink-soft">{item.what}</span>
        </span>
        <ChevronDown size={18} className={cx('mt-1 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panel}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 px-5 pb-5">
              <div>
                <h4 className="text-xs font-semibold tracking-wide text-muted uppercase">Why it matters</h4>
                <p className="mt-1 text-sm">{item.why}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold tracking-wide text-muted uppercase">Supporting evidence</h4>
                {item.evidence.map((evidence) => (
                  <figure key={evidence.text} className="mt-2 rounded-2xl bg-panel p-3.5">
                    <figcaption className="mb-1 flex items-center gap-1.5 text-xs text-muted">
                      <Quote size={13} /> {evidenceLabel[evidence.kind]}
                      {item.month && evidence.kind === 'sample' && ` · ${monthName(item.month)}`}
                    </figcaption>
                    <blockquote className="text-sm">{evidence.text}</blockquote>
                  </figure>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button small onClick={onEdit}>
                  <Pencil size={14} /> Edit or correct
                </Button>
                <Button small variant="ghost" onClick={onRemove}>
                  <Trash2 size={14} /> Remove
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}
