import type { Achievement, Challenge, PlanGoal, Skill } from '../types'
import { monthName, PLAN_YEAR } from './util'

export const SUGGESTED_QUESTIONS = [
  'What am I most proud of?',
  'What achievements did I overlook?',
  'How have my skills improved?',
  'What challenges did I overcome?',
  'What should I focus on next year?',
]

export interface AnswerContext {
  skills: Skill[]
  visible: Achievement[]
  challenges: Challenge[]
  plan: PlanGoal[]
}

const lines = (items: Achievement[]) =>
  items.map((a) => `• ${a.title}${a.month ? ` (${monthName(a.month)})` : ''}`).join('\n')

/**
 * Simulated replies, assembled from the prototype's data with fixed wording.
 * Nothing is sent to Gemini or any other service.
 */
export function answer(question: string, ctx: AnswerContext): { text: string; refs?: string[] } {
  const q = question.toLowerCase()
  const done = ctx.visible.filter((a) => a.status === 'completed')
  const open = ctx.visible.filter((a) => a.status !== 'completed')
  const withRefs = (text: string, items: Achievement[]) => ({ text, refs: items.map((a) => a.id) })

  if (!ctx.visible.length) {
    return { text: 'I have nothing to draw on with the current settings. Turn a data source back on, or add an achievement.' }
  }

  if (/proud|best|highlight|biggest/.test(q)) {
    const top = done.filter((a) => !a.sensitive && !a.overlooked).slice(0, 3)
    const pick = top.length ? top : done.slice(0, 3)
    return withRefs(`Only you can say what you’re proudest of. From what’s here, these stand out:\n\n${lines(pick)}`, pick)
  }

  if (/overlook|forg[eo]t|miss|small win/.test(q)) {
    const small = done.filter((a) => a.overlooked)
    if (!small.length) return { text: 'Nothing is marked as easy to miss. You can add something I missed under Recognise.' }
    return withRefs(`These are easy to pass over:\n\n${lines(small)}\n\n${small[0].why}`, small)
  }

  if (/skill|improv|learn|grow/.test(q)) {
    const evidence = done.filter((a) => a.category === 'Project' || a.category === 'Skills' || a.category === 'Academic')
    return withRefs(
      `Here is what your year shows:\n\n${ctx.skills.map((s) => `• ${s.name} — ${s.note}`).join('\n')}\n\nI can’t measure how much you improved from this data, so I won’t put a score on it.`,
      evidence,
    )
  }

  if (/challeng|overcome|hard|difficult|struggl/.test(q)) {
    if (!ctx.challenges.length) return { text: 'No challenges are listed, and I’d rather not guess at what was hard for you.' }
    const refs = ctx.visible.filter((a) => ctx.challenges.some((c) => c.achievementId === a.id))
    return withRefs(
      `Going by your data:\n\n${ctx.challenges.map((c) => `• ${c.challenge}. ${c.progress}`).join('\n')}\n\nCorrect me under Grow if any of these felt different.`,
      refs,
    )
  }

  if (/focus|next|plan|goal|roadmap|should/.test(q) || q.includes(String(PLAN_YEAR))) {
    if (!ctx.plan.length) return { text: 'Your roadmap is empty. Add a goal under Plan and I can help you order it.' }
    const first = ctx.plan.slice(0, 3).map((g) => {
      const step = [...g.weekly, ...g.daily, ...g.milestones].find((t) => !t.done)
      return `• ${g.title}${step ? `\n  Next step: ${step.text}` : ''}`
    })
    return withRefs(
      `I’d keep it to a few things. These come from your roadmap and are suggestions:\n\n${first.join('\n')}`,
      open,
    )
  }

  if (/ongoing|unfinished|still|progress/.test(q)) {
    if (!open.length) return { text: 'Nothing is marked as ongoing or planned.' }
    return withRefs(`Still in motion, and not counted as achievements:\n\n${lines(open)}`, open)
  }

  // Otherwise, look for entries that share a meaningful word with the question.
  const words = q.split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !['what', 'when', 'have', 'this', 'year', 'about', 'tell', 'with', 'that'].includes(w))
  const found = ctx.visible.filter((a) => words.some((w) => `${a.title} ${a.what}`.toLowerCase().includes(w)))
  if (found.length) {
    return withRefs(
      `Here’s what I have on that:\n\n${found.map((a) => `• ${a.what} (${a.status})`).join('\n')}`,
      found,
    )
  }
  return { text: 'This demo only knows the entries in your year, and I can’t find that in them. Try one of the suggested questions.' }
}
