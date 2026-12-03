import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { StatusChip } from '../../components/ui'
import { cx, MONTHS, monthName, monthShort, REVIEW_YEAR } from '../../lib/util'
import { useStore } from '../../state/store'
import { CATEGORIES, type Category } from '../../types'
import { Heading, Rise } from '../parts'

const COLOURS: Record<Category, string> = {
  Academic: '#1a56d6',
  Career: '#1f1f1f',
  Project: '#7b4fb8',
  Skills: '#17808f',
  Personal: '#c4485a',
}

/** The year as a month chart. */
export function Moments() {
  const { visible } = useStore()
  const dated = visible.filter((a) => a.month)
  const [month, setMonth] = useState<number | null>(() => (dated.length ? Math.min(...dated.map((a) => a.month!)) : null))
  const inMonth = dated.filter((a) => a.month === month)
  const areas = CATEGORIES.filter((c) => dated.some((a) => a.category === c))
  const tallest = Math.max(3, ...MONTHS.map((_, i) => dated.filter((a) => a.month === i + 1).length))

  return (
    <div>
      <Heading title="Moments That Mattered">Your {REVIEW_YEAR}, month by month. Tap a month to open it.</Heading>

      <Rise order={1}>
        <div className="grid grid-cols-12 gap-1 sm:gap-2" role="group" aria-label="Month chart">
          {MONTHS.map((name, i) => {
            const items = dated.filter((a) => a.month === i + 1)
            const selected = month === i + 1
            return (
              <button
                key={name}
                type="button"
                aria-pressed={selected}
                aria-label={`${name}, ${items.length} ${items.length === 1 ? 'entry' : 'entries'}`}
                onClick={() => setMonth(i + 1)}
                className={cx('flex flex-col items-center gap-2 rounded-2xl px-0.5 py-2 text-[11px] sm:text-xs', selected ? 'bg-white font-semibold shadow' : 'hover:bg-white/60')}
              >
                <span className="flex h-36 w-full max-w-9 flex-col-reverse gap-1">
                  {items.length === 0 && <span className="h-1 rounded-full bg-ink/15" />}
                  {items.map((a, n) => (
                    <motion.span
                      key={a.id}
                      className="block w-full origin-bottom rounded-lg"
                      style={{ height: `${100 / tallest}%`, backgroundColor: COLOURS[a.category] }}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: 0.35 + i * 0.05 + n * 0.08 }}
                    />
                  ))}
                </span>
                {monthShort(i + 1)}
              </button>
            )
          })}
        </div>
        <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
          {areas.map((area) => (
            <li key={area} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm" style={{ backgroundColor: COLOURS[area] }} /> {area}
            </li>
          ))}
        </ul>
      </Rise>

      <AnimatePresence mode="wait">
        <motion.div key={month ?? 'none'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mx-auto mt-5 max-w-2xl text-sm">
          {month === null ? (
            <p className="text-center">No months yet. Add one by editing an entry.</p>
          ) : (
            <>
              <p className="text-center text-2xl font-medium">{monthName(month)}</p>
              {inMonth.length === 0 && <p className="mt-1 text-center opacity-70">Nothing recorded this month.</p>}
              <ul className="mt-2 space-y-2">
                {inMonth.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-center gap-2 border-t border-ink/15 pt-2 text-base">
                    <StatusChip status={a.status} /> {a.title}
                  </li>
                ))}
              </ul>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
