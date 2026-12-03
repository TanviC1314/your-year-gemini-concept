import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { AchievementDetail, AchievementTile } from '../../components/AchievementCard'
import { AchievementForm } from '../../components/AchievementForm'
import { cx } from '../../lib/util'
import { useStore } from '../../state/store'
import type { Achievement } from '../../types'
import { Heading, UndoBar } from '../parts'

/** Skill names drifting past; the second copy only makes the loop seamless. */
function SkillStream({ names }: { names: string[] }) {
  return (
    <motion.div className="marquee mt-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.8 }}>
      <div className="marquee-track">
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-label={copy ? undefined : 'Skills you used'} aria-hidden={copy} className="flex shrink-0 items-center">
            {names.map((name) => (
              <li key={name} className="flex items-center gap-5 pr-5 text-2xl font-medium whitespace-nowrap sm:text-3xl">
                {name}
                <span aria-hidden className="text-base text-[#f6c1c7]">✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </motion.div>
  )
}

/** Forgotten wins and skills on one slide, each said once. */
export function FarCome() {
  const { visible, completed, skills, removeAchievement } = useStore()
  const [openId, setOpenId] = useState<string | null>(null)
  /** `undefined` closed, `null` adding, otherwise editing. */
  const [editing, setEditing] = useState<Achievement | null | undefined>(undefined)

  // The easiest ones to forget come first, and get the larger tiles.
  const wins = [...completed].sort((a, b) => Number(b.overlooked ?? false) - Number(a.overlooked ?? false))
  const inMotion = visible.filter((a) => a.status !== 'completed')
  const open = visible.find((a) => a.id === openId)

  return (
    <div>
      <Heading kicker="Including the wins you might have forgotten" title="Look How Far You’ve Come">
        Select any win to see why it matters.
      </Heading>

      <UndoBar />

      <ul className="flex flex-wrap justify-center gap-3">
        {wins.map((item, i) => (
          <li key={item.id} className={cx('w-full', i < 2 ? 'sm:w-[calc(50%-0.375rem)]' : 'sm:w-[calc(50%-0.375rem)] lg:w-[calc(33.333%-0.5rem)]')}>
            <AchievementTile item={item} order={i} large={i < 2} onOpen={() => setOpenId(item.id)} />
          </li>
        ))}
      </ul>
      {wins.length === 0 && <p className="text-center text-sm opacity-75">Nothing here yet.</p>}

      {skills.length > 0 && <SkillStream names={skills.map((s) => s.name)} />}

      <motion.div className="mt-3 flex flex-wrap items-center justify-center gap-2" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
        {inMotion.length > 0 && <span className="mr-1 text-xs font-semibold tracking-[0.16em] uppercase opacity-70">In progress</span>}
        {inMotion.map((item) => (
          <button key={item.id} type="button" onClick={() => setOpenId(item.id)} className="flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-2 text-sm hover:bg-white/22">
            <span aria-hidden className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#fbbf6b] opacity-70 motion-reduce:animate-none" />
              <span className="relative size-2 rounded-full bg-[#fbbf6b]" />
            </span>
            {item.title}
          </button>
        ))}
        <button type="button" onClick={() => setEditing(null)} className="flex items-center gap-1.5 rounded-full border border-white/50 px-3.5 py-2 text-sm hover:bg-white/15">
          <Plus size={14} /> Add what Gemini missed
        </button>
      </motion.div>

      <div className="text-ink">
        {open && (
          <AchievementDetail
            item={open}
            onClose={() => setOpenId(null)}
            onEdit={() => {
              setOpenId(null)
              setEditing(open)
            }}
            onRemove={() => {
              setOpenId(null)
              removeAchievement(open.id)
            }}
          />
        )}
        {editing !== undefined && <AchievementForm item={editing} onClose={() => setEditing(undefined)} />}
      </div>
    </div>
  )
}
