import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { personalProfile } from '../data/personal'
import { sampleProfile } from '../data/sample'
import { buildPlan } from '../lib/plan'
import { RECAP_LIMIT } from '../lib/recap'
import type { Achievement, Challenge, ChatMessage, Goal, PlanGoal, Profile, Skill, Theme } from '../types'

export const PROFILES: Profile[] = [personalProfile, sampleProfile]

export interface ProfileState {
  achievements: Achievement[]
  /** Ids of removed entries. They keep their place, so restoring puts them back where they were. */
  removed: string[]
  goals: Goal[]
  challenges: Challenge[]
  plan: PlanGoal[]
  chat: ChatMessage[]
  /** Achievement ids chosen for the shared recap. */
  shared: string[]
  sources: { conversations: boolean; details: boolean }
}

const freshState = (profile: Profile): ProfileState => ({
  achievements: profile.achievements,
  removed: [],
  goals: profile.goals,
  challenges: profile.challenges,
  plan: buildPlan(profile.plans),
  chat: [],
  shared: profile.achievements.filter((a) => a.status === 'completed' && !a.sensitive).map((a) => a.id),
  sources: { conversations: true, details: true },
})

const KEY = 'your-year-gemini:v2'
interface Saved {
  activeId: string
  byProfile: Record<string, ProfileState>
}

/** Edits stay in this browser. Anything unreadable falls back to the starting data. */
function load(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    if (saved && PROFILES.some((p) => p.id === saved.activeId) && saved.byProfile) return saved
  } catch {
    // Fall through to a fresh state.
  }
  return { activeId: personalProfile.id, byProfile: {} }
}

interface Store {
  profile: Profile
  state: ProfileState
  /** Achievements allowed by the current source controls. */
  visible: Achievement[]
  completed: Achievement[]
  removedItems: Achievement[]
  /** Empty when the source they were drawn from is switched off. */
  skills: Skill[]
  themes: Theme[]
  update: (change: (state: ProfileState) => Partial<ProfileState>) => void
  switchProfile: (id: string) => void
  reset: () => void
  saveAchievement: (achievement: Achievement) => void
  removeAchievement: (id: string) => void
  restoreAchievement: (id: string) => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(load)
  const profile = PROFILES.find((p) => p.id === saved.activeId)!
  const state = useMemo(() => saved.byProfile[profile.id] ?? freshState(profile), [saved.byProfile, profile])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved))
    } catch {
      // Storage can be unavailable. The session still works.
    }
  }, [saved])

  const update = useCallback<Store['update']>((change) => {
    setSaved((current) => {
      const owner = PROFILES.find((p) => p.id === current.activeId)!
      const before = current.byProfile[owner.id] ?? freshState(owner)
      return { ...current, byProfile: { ...current.byProfile, [owner.id]: { ...before, ...change(before) } } }
    })
  }, [])

  const value = useMemo<Store>(() => {
    const contextOn = profile.id === 'sample' ? state.sources.conversations : state.sources.details
    const visible = state.achievements.filter((a) =>
      !state.removed.includes(a.id) && a.evidence.some(
        (e) =>
          e.kind === 'user' ||
          (e.kind === 'sample' && state.sources.conversations) ||
          (e.kind === 'detail' && state.sources.details),
      ),
    )
    return {
      profile,
      state,
      visible,
      completed: visible.filter((a) => a.status === 'completed'),
      removedItems: state.removed.flatMap((id) => state.achievements.filter((a) => a.id === id)),
      skills: contextOn ? profile.skills : [],
      themes: contextOn ? profile.themes : [],
      update,
      switchProfile: (id) => setSaved((current) => ({ ...current, activeId: id })),
      reset: () =>
        setSaved((current) => {
          const rest = { ...current.byProfile }
          delete rest[current.activeId]
          return { ...current, byProfile: rest }
        }),
      saveAchievement: (achievement) =>
        update((s) => {
          const exists = s.achievements.some((a) => a.id === achievement.id)
          return {
            achievements: exists
              ? s.achievements.map((a) => (a.id === achievement.id ? achievement : a))
              : [...s.achievements, achievement],
            // A new completed, non-sensitive item joins the recap if there is room; others never do by default.
            shared:
              !exists && achievement.status === 'completed' && !achievement.sensitive && s.shared.filter((id) => !s.removed.includes(id)).length < RECAP_LIMIT
                ? [...s.shared, achievement.id]
                : s.shared,
          }
        }),
      removeAchievement: (id) =>
        update((s) => ({ removed: [...s.removed.filter((x) => x !== id), id] })),
      restoreAchievement: (id) =>
        update((s) => ({ removed: s.removed.filter((x) => x !== id) })),
    }
  }, [profile, state, update])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore needs a StoreProvider')
  return store
}
