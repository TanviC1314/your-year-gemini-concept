import { PLAN_CATEGORIES, type Cadence, type PlanCategory, type PlanGoal, type PlanLibrary, type Task } from '../types'
import { uid } from './util'

export const CADENCES: { id: Cadence; label: string }[] = [
  { id: 'milestones', label: 'Monthly milestones' },
  { id: 'weekly', label: 'This week' },
  { id: 'daily', label: 'Today' },
]

export const newTask = (text: string, extra: Partial<Task> = {}): Task => ({
  id: uid(),
  text,
  done: false,
  postponed: 0,
  ...extra,
})

export function fromTemplate(library: PlanLibrary, category: PlanCategory, variant = 0): PlanGoal {
  const template = library[category][variant % library[category].length]
  return {
    id: uid(),
    category,
    variant,
    title: template.title,
    basis: template.basis,
    milestones: template.milestones.map((m) => newTask(m.text, { month: m.month })),
    weekly: template.weekly.map((text) => newTask(text)),
    daily: template.daily.map((text) => newTask(text)),
  }
}

export const buildPlan = (library: PlanLibrary) => PLAN_CATEGORIES.map((category) => fromTemplate(library, category))

/** Swap in the next suggestion, keeping anything ticked off or written by hand. */
export function regenerate(goal: PlanGoal, library: PlanLibrary): PlanGoal {
  const next = fromTemplate(library, goal.category, goal.variant + 1)
  const keep = (list: Task[]) => list.filter((task) => task.done || task.own)
  const merge = (cadence: Cadence) => {
    const kept = keep(goal[cadence])
    return [...kept, ...next[cadence].filter((task) => !kept.some((k) => k.text === task.text))]
  }
  return { ...next, id: goal.id, milestones: merge('milestones'), weekly: merge('weekly'), daily: merge('daily') }
}

export function progressOf(goals: PlanGoal[]) {
  const tasks = goals.flatMap((g) => [...g.milestones, ...g.weekly, ...g.daily])
  const done = tasks.filter((t) => t.done).length
  return { done, total: tasks.length, percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0 }
}
