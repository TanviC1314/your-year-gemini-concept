import type { Achievement, Skill, Theme } from '../types'
import { monthShort, REVIEW_YEAR } from './util'

export const RECAP_W = 1080
export const RECAP_H = 1350
export const CLOSING_LINE = 'Take a moment to see how far you’ve actually come.'
const FAMILY = '"Google Sans Flex", "Google Sans", "Inter Variable", system-ui, sans-serif'
const MARGIN = 84

/** Only what appears here can ever leave the app. Evidence and chat text are not part of it. */
export interface Recap {
  name: string
  achievements: Pick<Achievement, 'title' | 'month'>[]
  skills: Skill['name'][]
  themes: Theme['label'][]
  illustrative: boolean
}

export const recapText = (recap: Recap) =>
  [
    `${recap.name ? `${recap.name}’s` : 'My'} ${REVIEW_YEAR}`,
    ...recap.achievements.map((a) => `✦ ${a.title}`),
    recap.skills.length ? `Skills: ${recap.skills.join(', ')}` : '',
    recap.themes.length ? `Themes: ${recap.themes.join(', ')}` : '',
    recap.illustrative ? '(Illustrative sample data)' : '',
  ]
    .filter(Boolean)
    .join('\n')

export const loadRecapFonts = () =>
  Promise.all([400, 500].map((weight) => document.fonts.load(`${weight} 40px ${FAMILY}`).catch(() => [])))

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number) {
  const out: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (!line || ctx.measureText(next).width <= width) line = next
    else {
      out.push(line)
      line = word
    }
  }
  out.push(line)
  if (out.length <= maxLines) return out
  return [...out.slice(0, maxLines - 1), `${out[maxLines - 1]}…`]
}

/** The preview and the downloaded image are this one drawing. */
export function drawRecap(canvas: HTMLCanvasElement, recap: Recap) {
  canvas.width = RECAP_W
  canvas.height = RECAP_H
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const width = RECAP_W - MARGIN * 2

  const background = ctx.createLinearGradient(0, 0, RECAP_W, RECAP_H)
  background.addColorStop(0, '#eaf1fe')
  background.addColorStop(0.55, '#f3ecfa')
  background.addColorStop(1, '#fbeef0')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, RECAP_W, RECAP_H)

  const accent = ctx.createLinearGradient(MARGIN, 0, MARGIN + 620, 0)
  accent.addColorStop(0, '#4285f4')
  accent.addColorStop(0.55, '#9b72cb')
  accent.addColorStop(1, '#d96570')

  const text = (value: string, x: number, y: number, size: number, color: string | CanvasGradient, weight = 400) => {
    ctx.font = `${weight} ${size}px ${FAMILY}`
    ctx.fillStyle = color
    ctx.fillText(value, x, y)
  }
  const block = (value: string, y: number, size: number, color: string, maxLines: number, x = MARGIN, w = width) => {
    ctx.font = `400 ${size}px ${FAMILY}`
    const rows = wrap(ctx, value, w, maxLines)
    rows.forEach((row, i) => text(row, x, y + i * size * 1.3, size, color))
    return y + rows.length * size * 1.3
  }

  text(recap.name ? `${recap.name}’s ${REVIEW_YEAR}` : `My ${REVIEW_YEAR}`, MARGIN, 150, 84, accent, 500)
  text('How far I came', MARGIN, 210, 38, '#444746')

  let y = 300
  for (const item of recap.achievements) {
    const month = item.month ? monthShort(item.month) : '✦'
    ctx.font = `400 34px ${FAMILY}`
    const rows = wrap(ctx, item.title, width - 150, 2)
    const height = 56 + rows.length * 44
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    ctx.beginPath()
    ctx.roundRect(MARGIN, y, width, height, 32)
    ctx.fill()
    text(month, MARGIN + 32, y + 62, 28, accent, 500)
    rows.forEach((row, i) => text(row, MARGIN + 124, y + 62 + i * 44, 34, '#1f1f1f'))
    y += height + 18
  }

  y += 46
  if (recap.skills.length) {
    text('Skills', MARGIN, y, 28, '#5f6368', 500)
    y = block(recap.skills.join('  ·  '), y + 46, 32, '#1f1f1f', 2) + 26
  }
  if (recap.themes.length) {
    text('Themes', MARGIN, y, 28, '#5f6368', 500)
    block(recap.themes.join('  ·  '), y + 46, 32, '#1f1f1f', 2)
  }

  text(recap.illustrative ? 'Illustrative sample data · Concept prototype' : 'Concept prototype · not a Google product', MARGIN, RECAP_H - 64, 24, '#5f6368')
}

/** The most achievements that fit on the card. */
export const RECAP_LIMIT = 5
