import { Counter } from '../../components/ui'
import { cx } from '../../lib/util'
import { useStore } from '../../state/store'
import { Heading, Rise } from '../parts'

const TILES = [
  'bg-[#1a56d6] text-white',
  'bg-[#7b4fb8] text-white',
  'bg-[#c4485a] text-white',
  'bg-ink text-white',
]

export function Glance() {
  const { completed, visible, skills, themes } = useStore()
  const stats = [
    { value: completed.length, label: 'completed achievements' },
    { value: completed.filter((a) => a.overlooked).length, label: 'easy-to-miss wins' },
    { value: skills.length, label: 'skills in your year' },
    { value: visible.length - completed.length, label: 'things still in motion' },
  ]

  return (
    <div>
      <Heading title="Your Year at a Glance">Counted from the entries in this story, so it changes when you edit them.</Heading>

      <div className="mb-6 grid grid-cols-2 gap-x-3 gap-y-6 text-center lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Rise key={stat.label} order={i}>
            <p className="gradient-text mx-auto w-fit text-7xl leading-none font-medium sm:text-8xl">
              <Counter value={stat.value} />
            </p>
            <p className="mt-2 text-sm text-ink-soft">{stat.label}</p>
          </Rise>
        ))}
      </div>

      {themes.length > 0 && (
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          {themes.map((theme, i) => (
            <Rise key={theme.label} order={4 + i} className={cx('w-full rounded-3xl p-5 shadow-lg sm:w-[calc(50%-0.375rem)] lg:w-[calc(25%-0.5625rem)]', TILES[i % TILES.length])}>
              <p className="text-xl leading-tight font-medium">{theme.label}</p>
              <p className="mt-2 text-sm text-white/85">{theme.note}</p>
            </Rise>
          ))}
        </div>
      )}
    </div>
  )
}
