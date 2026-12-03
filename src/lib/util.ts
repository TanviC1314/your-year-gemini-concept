export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export const monthName = (month: number | null | undefined) => (month ? MONTHS[month - 1] : 'Month not given')
export const monthShort = (month: number | null | undefined) => (month ? MONTHS[month - 1].slice(0, 3) : '—')

/** The month the person gave. Placeholder months only feed the month chart. */
export const realMonth = (item: { month: number | null; sampleMonth?: boolean }) => (item.sampleMonth ? null : item.month)

export const uid = () => Math.random().toString(36).slice(2, 10)

export const REVIEW_YEAR = 2026
export const PLAN_YEAR = 2027
