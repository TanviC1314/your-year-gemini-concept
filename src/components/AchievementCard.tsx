import { motion } from 'framer-motion'
import { ArrowUpRight, Briefcase, Code, GraduationCap, Heart, Lightbulb, Pencil, Trash2 } from 'lucide-react'
import { cx, monthName, realMonth } from '../lib/util'
import type { Achievement, Category } from '../types'
import { Button, evidenceLabel, Modal, StatusChip } from './ui'

const AREA: Record<Category, { Icon: typeof Code; tint: string }> = {
  Academic: { Icon: GraduationCap, tint: 'from-[#4285f4] to-[#7baaf7]' },
  Career: { Icon: Briefcase, tint: 'from-[#2fa7b8] to-[#6fd0c4]' },
  Project: { Icon: Code, tint: 'from-[#8b5cf6] to-[#c084fc]' },
  Skills: { Icon: Lightbulb, tint: 'from-[#f59e0b] to-[#fbbf6b]' },
  Personal: { Icon: Heart, tint: 'from-[#d96570] to-[#f29aa3]' },
}

/** A glass tile that flips up into place and opens into the detail. */
export function AchievementTile({ item, order, large, onOpen }: { item: Achievement; order: number; large?: boolean; onOpen: () => void }) {
  const { Icon, tint } = AREA[item.category]
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={{ opacity: 0, y: 48, rotateX: -35, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      transition={{ delay: 0.35 + order * 0.11, type: 'spring', stiffness: 120, damping: 16 }}
      whileHover={{ y: -6, scale: 1.02, transition: { type: 'spring', stiffness: 300, damping: 18 } }}
      whileTap={{ scale: 0.98 }}
      style={{ transformPerspective: 900 }}
      className="group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-4 text-left shadow-[0_18px_40px_-18px_rgb(0_0_0/0.55)] backdrop-blur-xl hover:border-white/40 hover:bg-white/15"
    >
      <span aria-hidden className="sheen" style={{ animationDelay: `${1.4 + order * 0.35}s` }} />
      <span aria-hidden className={cx('absolute -top-10 -right-10 size-28 rounded-full bg-linear-to-br opacity-35 blur-2xl transition-opacity group-hover:opacity-70', tint)} />

      <span className="flex items-center gap-3">
        <span className={cx('flex size-10 items-center justify-center rounded-2xl bg-linear-to-br shadow-lg', tint)}>
          <Icon size={20} />
        </span>
        <span className="text-xs font-semibold tracking-[0.16em] uppercase opacity-70">{item.category}</span>
        {item.overlooked && <span className="ml-auto rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#8a2f5c]">Easy to miss</span>}
      </span>
      <span className={cx('mt-2 block pr-6 leading-snug font-medium', large ? 'text-2xl' : 'text-lg')}>{item.title}</span>
      <ArrowUpRight size={18} aria-hidden className="absolute right-4 bottom-4 opacity-40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
    </motion.button>
  )
}

export function AchievementDetail({ item, onClose, onEdit, onRemove }: { item: Achievement; onClose: () => void; onEdit: () => void; onRemove: () => void }) {
  const month = realMonth(item)
  return (
    <Modal title={item.title} onClose={onClose}>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <StatusChip status={item.status} /> {item.category}
        {month && ` · ${monthName(month)}`}
      </div>
      <p className="mt-3 text-sm">{item.what}</p>
      <h4 className="mt-4 text-xs font-semibold tracking-wide text-muted uppercase">Why it matters</h4>
      <p className="mt-1 text-sm">{item.why}</p>
      <h4 className="mt-4 text-xs font-semibold tracking-wide text-muted uppercase">Supporting evidence</h4>
      {item.evidence.map((evidence) => (
        <figure key={evidence.text} className="mt-2 rounded-2xl bg-panel p-3.5">
          <figcaption className="mb-1 text-xs text-muted">{evidenceLabel[evidence.kind]}</figcaption>
          <blockquote className="text-sm">{evidence.text}</blockquote>
        </figure>
      ))}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={onRemove}>
          <Trash2 size={14} /> Remove
        </Button>
        <Button variant="primary" onClick={onEdit}>
          <Pencil size={14} /> Edit or correct
        </Button>
      </div>
    </Modal>
  )
}
