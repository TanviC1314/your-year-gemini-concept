import { motion } from 'framer-motion'
import { Undo2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useStore } from '../state/store'
import { cx } from '../lib/util'

export interface SlideProps {
  dark: boolean
  next: () => void
  restart: () => void
  /** Leaves the story and asks this in the chat. */
  discuss: (question: string) => void
}

/** A headline whose words rise into place one after another. */
export function Heading({ kicker, title, children }: { kicker?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-6 text-center">
      {kicker && <p className="mb-2 text-xs font-semibold tracking-[0.2em] uppercase opacity-70">{kicker}</p>}
      <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-5xl">
        {title.split(' ').map((word, i) => (
          <motion.span
            key={`${word}-${i}`}
            className="inline-block whitespace-pre"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 + i * 0.06 }}
          >
            {word}{' '}
          </motion.span>
        ))}
      </h2>
      {children && <p className="mx-auto mt-2 max-w-2xl text-sm opacity-80">{children}</p>}
    </header>
  )
}

/** Cards and rows arrive in sequence. */
export function Rise({ order = 0, className, children }: { order?: number; className?: string; children: ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 26, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.25 + order * 0.08, type: 'spring', stiffness: 140, damping: 18 }}
    >
      {children}
    </motion.div>
  )
}

export function Chip({ pressed, dark, onClick, children }: { pressed: boolean; dark: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cx(
        'rounded-full px-3.5 py-1.5 text-sm',
        pressed ? (dark ? 'bg-white font-medium text-ink' : 'bg-ink font-medium text-white') : dark ? 'bg-white/15 hover:bg-white/25' : 'bg-white/70 hover:bg-white',
      )}
    >
      {children}
    </button>
  )
}

export function UndoBar() {
  const { removedItems, restoreAchievement } = useStore()
  const item = removedItems.at(-1)
  if (!item) return null
  return (
    <div role="status" className="mb-3 flex items-center justify-between gap-3 rounded-full bg-white py-1.5 pr-1.5 pl-4 text-sm text-ink shadow">
      <span className="truncate">Removed “{item.title}”</span>
      <button type="button" onClick={() => restoreAchievement(item.id)} className="flex shrink-0 items-center gap-1.5 rounded-full bg-panel px-3 py-1.5 text-xs font-medium hover:bg-hover">
        <Undo2 size={13} /> Undo
      </button>
    </div>
  )
}
