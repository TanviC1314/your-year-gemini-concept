import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { StatusChip } from '../../components/ui'
import { cx, MONTHS, monthName, monthShort, REVIEW_YEAR } from '../../lib/util'
import { useStore } from '../../state/store'
import type { Achievement } from '../../types'
import { Heading, Rise } from '../parts'

export function Moments() {
  const { visible, completed, saveAchievement } = useStore()
  const dated = visible.filter((a) => a.month)
  const undated = visible.filter((a) => !a.month)
  const [month, setMonth] = useState<number | null>(() => dated[0]?.month ?? null)
  const inMonth = dated.filter((a) => a.month === month)
  // Headline milestones; the quieter wins have their own slide.
  const moments = completed
    .filter((a) => !a.sensitive && !a.overlooked)
    .slice(0, 4)
    .sort((a, b) => (a.month ?? 13) - (b.month ?? 13))

  const place = (item: Achievement, value: number) => {
    saveAchievement({
      ...item,
      month: value,
      evidence: [...item.evidence.filter((e) => e.kind !== 'user'), { kind: 'user', text: `You placed this in ${monthName(value)}.` }],
    })
    setMonth(value)
  }

  return (
    <div>
      <Heading title="Moments That Mattered">Milestones and turning points from your {REVIEW_YEAR}.</Heading>

      <ol className="flex flex-wrap justify-center gap-3">
        {moments.map((moment, i) => (
          <li key={moment.id} className="flex w-full sm:w-[calc(50%-0.375rem)] lg:w-[calc(25%-0.5625rem)]">
            <Rise order={i * 2} className="flex w-full flex-col rounded-3xl bg-white p-5 shadow-lg">
              <span className="gradient-text w-fit text-5xl font-medium">{i + 1}</span>
              <span className="mt-2 text-xs text-muted">{moment.category} · {monthName(moment.month)}</span>
              <span className="mt-1 text-lg leading-snug font-medium">{moment.title}</span>
              <span className="mt-1.5 text-sm text-ink-soft">{moment.why}</span>
            </Rise>
          </li>
        ))}
      </ol>
      {moments.length === 0 && <p className="rounded-3xl bg-white p-5 text-center text-sm text-muted">Nothing to show with the current data settings.</p>}

      <Rise order={8} className="mt-4 rounded-3xl bg-white p-4 shadow-lg">
        <div className="grid grid-cols-6 gap-1 sm:grid-cols-12" role="group" aria-label="Monthly timeline">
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
                className={cx('flex flex-col items-center gap-2 rounded-2xl py-2.5 text-xs', selected ? 'bg-blue-wash font-semibold' : 'hover:bg-panel')}
              >
                {monthShort(i + 1)}
                <span className={cx('size-2.5 rounded-full', count ? 'gradient-fill' : 'bg-line-strong/50')} />
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={month ?? 'none'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 rounded-2xl bg-panel p-3.5 text-sm">
            {month === null ? (
              <p className="text-muted">No months were given, so none are guessed. Add one below if you know when something happened.</p>
            ) : (
              <>
                <p className="font-semibold">{monthName(month)}</p>
                {inMonth.length === 0 && <p className="mt-1 text-muted">Nothing recorded this month.</p>}
                <ul className="mt-1.5 space-y-1.5">
                  {inMonth.map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center gap-2">
                      <StatusChip status={a.status} /> {a.title}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {undated.length > 0 && (
          <details className="mt-3">
            <summary className="text-sm font-medium">Place entries on the timeline ({undated.length} without a month)</summary>
            <ul className="mt-2 space-y-2">
              {undated.map((a) => (
                <li key={a.id} className="flex flex-col gap-1.5 text-sm sm:flex-row sm:items-center sm:justify-between">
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
      </Rise>
    </div>
  )
}
