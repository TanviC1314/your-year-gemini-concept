import { PLAN_CATEGORIES, type PlanCategory, type PlanGoal, type PlanLibrary, type Task } from '../types'
import { uid } from './util'

const task = (text: string, month?: number): Task => ({ id: uid(), text, month })

function fromTemplate(library: PlanLibrary, category: PlanCategory): PlanGoal {
  const template = library[category][0]
  return {
    id: uid(),
    category,
    title: template.title,
    basis: template.basis,
    milestones: template.milestones.map((m) => task(m.text, m.month)),
    weekly: template.weekly.map((text) => task(text)),
    daily: template.daily.map((text) => task(text)),
  }
}

/** One suggested direction per area. */
export const buildPlan = (library: PlanLibrary) => PLAN_CATEGORIES.map((category) => fromTemplate(library, category))
