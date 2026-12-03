import { motion } from 'framer-motion'
import { Copy, Download, Lock, Pencil, Share2, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AchievementForm } from '../../components/AchievementForm'
import { Button, IconButton } from '../../components/ui'
import { CLOSING_LINE, drawRecap, loadRecapFonts, RECAP_LIMIT, recapText, type Recap } from '../../lib/recap'
import { monthName, realMonth } from '../../lib/util'
import { useStore } from '../../state/store'
import type { Achievement } from '../../types'
import { Rise, UndoBar } from '../parts'

export function ReadyToShare() {
  const { profile, state, completed, skills, themes, update, removeAchievement } = useStore()
  const [include, setInclude] = useState({ name: true, skills: true, themes: true })
  const [editing, setEditing] = useState<Achievement | null>(null)
  const [notice, setNotice] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)

  const chosen = completed.filter((a) => state.shared.includes(a.id)).slice(0, RECAP_LIMIT)
  const full = chosen.length >= RECAP_LIMIT
  const chosenKey = JSON.stringify(chosen.map((a) => [a.id, a.title, a.month, a.sampleMonth]))

  const recap = useMemo<Recap>(
    () => ({
      name: include.name ? profile.name : '',
      // Placeholder months never leave the app.
      achievements: chosen.map((a) => ({ title: a.title, month: realMonth(a) })),
      skills: include.skills ? skills.slice(0, 6).map((s) => s.name) : [],
      themes: include.themes ? themes.slice(0, 3).map((t) => t.label) : [],
      illustrative: profile.id === 'sample',
    }),
    // `chosen` is rebuilt each render; `chosenKey` captures what matters in it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile, include, skills, themes, chosenKey],
  )

  useEffect(() => {
    let current = true
    loadRecapFonts().then(() => current && canvas.current && drawRecap(canvas.current, recap))
    return () => {
      current = false
    }
  }, [recap])

  // Keeps only what is ticked on screen, so nothing past the limit slips in when a space opens.
  const toggle = (id: string) => {
    const ids = chosen.map((a) => a.id)
    update(() => ({ shared: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] }))
  }
  const blob = () => new Promise<Blob | null>((resolve) => canvas.current!.toBlob(resolve, 'image/png'))

  const download = async () => {
    const image = await blob()
    if (!image) return setNotice('The image could not be created in this browser.')
    const url = URL.createObjectURL(image)
    Object.assign(document.createElement('a'), { href: url, download: 'my-year.png' }).click()
    URL.revokeObjectURL(url)
    setNotice('Image saved to your downloads.')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(recapText(recap))
      setNotice('Summary copied.')
    } catch {
      setNotice('Copying is blocked in this browser. Download the image instead.')
    }
  }

  const share = async () => {
    const image = await blob()
    const file = image && new File([image], 'my-year.png', { type: 'image/png' })
    const data = file && navigator.canShare?.({ files: [file] }) ? { files: [file] } : { text: recapText(recap) }
    try {
      await navigator.share(data)
      setNotice('Shared.')
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setNotice('Sharing did not work here. Download or copy instead.')
    }
  }

  return (
    <div>
      <header className="mb-1 text-center">
        <p className="mb-2 text-xs font-semibold tracking-[0.2em] uppercase opacity-70">Your Year, Ready to Share</p>
        <p className="mx-auto max-w-2xl text-lg opacity-85 sm:text-xl">You may have spent the year focusing on what you haven’t achieved.</p>
        <motion.h2
          className="mx-auto mt-2 w-fit max-w-3xl bg-linear-to-r from-[#8ab4f8] via-[#c9a7f0] to-[#f2a3ab] bg-clip-text text-3xl font-medium tracking-tight text-balance text-transparent sm:text-4xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
        >
          {CLOSING_LINE}
        </motion.h2>
      </header>

      <UndoBar />

      <div className="grid items-start gap-4 md:grid-cols-[1fr_20rem]">
        <Rise order={2} className="rounded-3xl bg-white p-4 text-ink shadow-lg">
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Your achievements ({chosen.length} of up to {RECAP_LIMIT} on the recap)</legend>
            <ul className="divide-y divide-line">
              {completed.map((a) => {
                const checked = chosen.some((c) => c.id === a.id)
                return (
                  <li key={a.id} className="flex items-center gap-1 py-1.5">
                    <label className="flex min-w-0 flex-1 items-start gap-3 py-1 text-sm">
                      <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={checked} disabled={!checked && full} onChange={() => toggle(a.id)} />
                      <span>
                        {a.title}
                        <span className="block text-xs text-muted">
                          {realMonth(a) ? monthName(a.month) : a.category}
                          {a.sensitive && ' · Sensitive: left out unless you choose it'}
                        </span>
                      </span>
                    </label>
                    <IconButton label={`Edit ${a.title}`} className="size-8" onClick={() => setEditing(a)}>
                      <Pencil size={14} />
                    </IconButton>
                    <IconButton label={`Remove ${a.title}`} className="size-8" onClick={() => removeAchievement(a.id)}>
                      <Trash2 size={14} />
                    </IconButton>
                  </li>
                )
              })}
            </ul>
            {completed.length === 0 && <p className="text-sm text-muted">No completed achievements to share.</p>}
          </fieldset>
          <fieldset className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <legend className="mb-1.5 text-sm font-semibold">Also include</legend>
            {(['name', 'skills', 'themes'] as const).map((key) => (
              <label key={key} className="flex items-center gap-2">
                <input type="checkbox" checked={include[key]} onChange={() => setInclude((v) => ({ ...v, [key]: !v[key] }))} />
                {key === 'name' ? 'My first name' : key === 'skills' ? 'Skills' : 'Themes'}
              </label>
            ))}
          </fieldset>
        </Rise>

        <Rise order={4} className="mx-auto w-full max-w-72">
          <canvas ref={canvas} role="img" aria-label={`Recap preview. ${recapText(recap)}`} className="mx-auto block w-[min(100%,30dvh)] rounded-3xl shadow-2xl" />
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Button variant="tonal" onClick={download} disabled={!chosen.length}>
              <Download size={15} /> Download
            </Button>
            <Button variant="tonal" onClick={copy} disabled={!chosen.length}>
              <Copy size={15} /> Copy
            </Button>
            {'share' in navigator && (
              <Button variant="tonal" onClick={share} disabled={!chosen.length}>
                <Share2 size={15} /> Share
              </Button>
            )}
          </div>
          <p role="status" className="mt-2 min-h-4 text-center text-xs">{notice}</p>
          <p className="flex items-center justify-center gap-1.5 text-center text-xs opacity-75">
            <Lock size={12} /> Private until you share. No conversation text.
          </p>
        </Rise>
      </div>

      {editing && (
        <div className="text-ink">
          <AchievementForm item={editing} onClose={() => setEditing(null)} />
        </div>
      )}
    </div>
  )
}
