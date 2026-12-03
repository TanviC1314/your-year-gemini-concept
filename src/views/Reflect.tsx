import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { Button, Counter, Reveal, SectionTitle, Sparkle } from '../components/ui'
import { cx, monthName, REVIEW_YEAR } from '../lib/util'
import { useStore } from '../state/store'
import type { Category, View } from '../types'

const AREAS: Category[] = ['Academic', 'Career', 'Project', 'Skills', 'Personal']

export function Reflect({ go }: { go: (view: View) => void }) {
  const { profile, completed, visible, skills, themes } = useStore()
  // Small wins and sensitive items are held back from the headline moments.
  const moments = completed.filter((a) => !a.sensitive).slice(0, 4)
  const stats = [
    { value: completed.length, label: 'completed achievements' },
    { value: completed.filter((a) => a.overlooked).length, label: 'easy-to-miss wins' },
    { value: skills.length, label: 'skills in your year' },
    { value: visible.length - completed.length, label: 'things still in motion' },
  ]
  const areas = AREAS.map((area) => ({ area, count: completed.filter((a) => a.category === area).length })).filter(
    (a) => a.count,
  )
  const most = Math.max(1, ...areas.map((a) => a.count))

  return (
    <div className="space-y-16">
      <section className="flex min-h-[56vh] flex-col items-center justify-center text-center">
        <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.1 }}>
          <Sparkle size={52} />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="gradient-text mt-6 text-5xl font-medium tracking-tight sm:text-6xl"
        >
          Hello, {profile.name}
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-4 text-2xl text-ink-soft sm:text-3xl">
          Your {REVIEW_YEAR}, and how far you came.
        </motion.p>
        <p className="mt-3 max-w-md text-sm text-muted">{profile.notice}</p>
        <Button
          variant="tonal"
          className="mt-8"
          onClick={() => document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' })}
        >
          Show my year <ArrowDown size={16} />
        </Button>
      </section>

      <section id="story" className="scroll-mt-4">
        <SectionTitle eyebrow="Reflect" title="Your year at a glance">
          Every number is counted from the entries in this prototype, and changes when you edit them.
        </SectionTitle>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08} className="gradient-wash rounded-3xl p-5">
              <p className="gradient-text w-fit text-5xl font-medium">
                <Counter value={stat.value} />
              </p>
              <p className="mt-2 text-sm text-ink-soft">{stat.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title="Moments worth remembering" />
        {moments.length === 0 ? (
          <p className="rounded-3xl bg-panel p-5 text-sm text-muted">Nothing to show with the current data settings.</p>
        ) : (
          <ol className="space-y-3">
            {moments.map((moment, i) => (
              <li key={moment.id}>
                <Reveal delay={i * 0.05} className="flex gap-4 rounded-3xl border border-line p-5">
                  <span className="gradient-fill mt-1 w-1.5 shrink-0 rounded-full" />
                  <div>
                    <p className="text-xs text-muted">{moment.category} · {monthName(moment.month)}</p>
                    <p className="mt-1 text-xl">{moment.title}</p>
                    <p className="mt-1 text-sm text-ink-soft">{moment.what}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="grid gap-10 md:grid-cols-2">
        <div>
          <SectionTitle title="Where you achieved" />
          <ul className="space-y-3">
            {areas.map(({ area, count }, i) => (
              <li key={area} className="grid grid-cols-[5.5rem_1fr_1.5rem] items-center gap-3 text-sm">
                <span>{area}</span>
                <span className="h-3 overflow-hidden rounded-full bg-panel">
                  <motion.span
                    className="gradient-fill block h-full rounded-full"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(count / most) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: i * 0.08 }}
                  />
                </span>
                <span className="text-right text-muted">{count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionTitle title="Skills and knowledge" />
          <ul className="flex flex-wrap gap-2">
            {skills.map((skill, i) => (
              <li key={skill.name}>
                <Reveal delay={i * 0.04} className="rounded-2xl bg-panel px-3.5 py-2">
                  <p className="text-sm font-medium">{skill.name}</p>
                  <p className="text-xs text-muted">{skill.note}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <SectionTitle title="Themes of your year" />
        <div className="grid gap-3 sm:grid-cols-2">
          {themes.map((theme, i) => (
            <Reveal key={theme.label} delay={i * 0.06} className={cx('rounded-3xl p-5', i % 3 === 0 ? 'gradient-wash' : 'bg-panel')}>
              <p className="text-lg">{theme.label}</p>
              <p className="mt-1 text-sm text-ink-soft">{theme.note}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal className="flex justify-center">
        <Button variant="primary" onClick={() => go('recognise')}>
          See what you may have forgotten <ArrowRight size={16} />
        </Button>
      </Reveal>
    </div>
  )
}
