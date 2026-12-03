export const CATEGORIES = ['Academic', 'Career', 'Project', 'Skills', 'Personal'] as const
export type Category = (typeof CATEGORIES)[number]

/** Only `completed` items are ever counted or shared as achievements. */
export type Status = 'completed' | 'ongoing' | 'planned'

/**
 * Where a piece of evidence came from.
 * detail: something the person told us about themselves.
 * sample: an invented conversation, used only by the illustrative profile.
 * user: added or corrected by hand in this prototype.
 */
export type EvidenceKind = 'detail' | 'sample' | 'user'

export interface Evidence {
  kind: EvidenceKind
  text: string
}

export interface Achievement {
  id: string
  title: string
  what: string
  why: string
  /** 1–12, or null when no month is known. Never guessed. */
  month: number | null
  /** The month is a placeholder, not something the person told us. */
  sampleMonth?: boolean
  category: Category
  status: Status
  evidence: Evidence[]
  /** A small win that is easy to overlook. */
  overlooked?: boolean
  /** Left out of shared recaps unless the person opts it in. */
  sensitive?: boolean
  edited?: boolean
}

export interface Skill {
  name: string
  note: string
}

export interface Theme {
  label: string
  note: string
}

export interface Challenge {
  id: string
  challenge: string
  progress: string
  achievementId?: string
}

export const PLAN_CATEGORIES = ['Career', 'Fitness', 'Education', 'Languages', 'Personal'] as const
export type PlanCategory = (typeof PLAN_CATEGORIES)[number]

export interface PlanTemplate {
  title: string
  basis: string
  milestones: { month: number; text: string }[]
  weekly: string[]
  daily: string[]
}

export type PlanLibrary = Record<PlanCategory, PlanTemplate[]>

export interface Profile {
  id: string
  name: string
  switcherLabel: string
  notice: string
  achievements: Achievement[]
  skills: Skill[]
  themes: Theme[]
  challenges: Challenge[]
  plans: PlanLibrary
}

export interface Task {
  id: string
  text: string
  /** Milestones only. */
  month?: number
}

export interface PlanGoal {
  id: string
  category: PlanCategory
  title: string
  basis: string
  milestones: Task[]
  weekly: Task[]
  daily: Task[]
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  /** Achievements the answer is based on. */
  refs?: string[]
}
