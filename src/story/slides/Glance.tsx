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
  const highlights = completed.filter((a) => !a.sensitive).slice(0, 3)

  return (
    <div>
      <Heading title="Your Year at a Glance">Counted from the entries in this story, so it changes when you edit them.</Heading>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Rise key={stat.label} order={i} className="rounded-3xl bg-white p-5 shadow-lg">
            <p className="gradient-text w-fit text-6xl font-medium sm:text-7xl">
              <Counter value={stat.value} />
            </p>
            <p className="mt-1 text-sm text-ink-soft">{stat.label}</p>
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

      {highlights.length > 0 && (
        <Rise order={8} className="mt-6 text-center">
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] uppercase opacity-60">Highlights</p>
          <ul className="flex flex-wrap justify-center gap-2">
            {highlights.map((a) => (
              <li key={a.id} className="rounded-full bg-white px-4 py-2 text-sm shadow">{a.title}</li>
            ))}
          </ul>
        </Rise>
      )}
    </div>
  )
}
