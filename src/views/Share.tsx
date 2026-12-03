import { Copy, Download, Lock, Share2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, SectionTitle } from '../components/ui'
import { drawRecap, loadRecapFonts, RECAP_LIMIT, recapText, type Recap } from '../lib/recap'
import { monthName } from '../lib/util'
import { useStore } from '../state/store'

export function Share() {
  const { profile, state, completed, skills, themes, update } = useStore()
  const [include, setInclude] = useState({ name: true, skills: true, themes: true })
  const [notice, setNotice] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)

  const chosen = completed.filter((a) => state.shared.includes(a.id)).slice(0, RECAP_LIMIT)
  const full = chosen.length >= RECAP_LIMIT

  const recap = useMemo<Recap>(
    () => ({
      name: include.name ? profile.name : '',
      achievements: chosen.map(({ title, month }) => ({ title, month })),
      skills: include.skills ? skills.slice(0, 6).map((s) => s.name) : [],
      themes: include.themes ? themes.slice(0, 3).map((t) => t.label) : [],
      illustrative: profile.id === 'sample',
    }),
    // `chosen` is rebuilt each render; its ids and titles are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile, include, skills, themes, JSON.stringify(chosen.map((a) => [a.id, a.title, a.month]))],
  )

  useEffect(() => {
    let current = true
    loadRecapFonts().then(() => current && canvas.current && drawRecap(canvas.current, recap))
    return () => {
      current = false
    }
  }, [recap])

  const toggle = (id: string) =>
    update((s) => ({ shared: s.shared.includes(id) ? s.shared.filter((x) => x !== id) : [...s.shared, id] }))

  const blob = () => new Promise<Blob | null>((resolve) => canvas.current!.toBlob(resolve, 'image/png'))

  const download = async () => {
    const image = await blob()
    if (!image) return setNotice('The image could not be created in this browser.')
    const url = URL.createObjectURL(image)
    const link = Object.assign(document.createElement('a'), { href: url, download: 'my-year.png' })
    link.click()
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
      <SectionTitle eyebrow="Share" title="Share your year">
        Choose what appears. Conversation text and evidence are never included.
      </SectionTitle>
      <p className="mb-6 flex w-fit items-center gap-2 rounded-full bg-panel px-3.5 py-1.5 text-xs">
        <Lock size={13} /> Private until you download, copy or share it
      </p>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Achievements ({chosen.length} of up to {RECAP_LIMIT})</legend>
            <div className="space-y-2">
              {completed.map((a) => {
                const checked = chosen.some((c) => c.id === a.id)
                return (
                  <label key={a.id} className="flex items-start gap-3 rounded-2xl border border-line p-3.5 text-sm">
                    <input type="checkbox" className="mt-0.5 size-4" checked={checked} disabled={!checked && full} onChange={() => toggle(a.id)} />
                    <span>
                      {a.title}
                      <span className="block text-xs text-muted">
                        {monthName(a.month)}
                        {a.sensitive && ' · Sensitive: left out unless you choose it'}
                      </span>
                    </span>
                  </label>
                )
              })}
              {completed.length === 0 && <p className="text-sm text-muted">No completed achievements to share.</p>}
            </div>
          </fieldset>
          <fieldset className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <legend className="mb-2 text-sm font-semibold">Also include</legend>
            {(['name', 'skills', 'themes'] as const).map((key) => (
              <label key={key} className="flex items-center gap-2">
                <input type="checkbox" checked={include[key]} onChange={() => setInclude((v) => ({ ...v, [key]: !v[key] }))} />
                {key === 'name' ? 'My first name' : key === 'skills' ? 'Skills' : 'Themes'}
              </label>
            ))}
          </fieldset>
        </div>

        <div className="lg:sticky lg:top-4">
          <canvas
            ref={canvas}
            role="img"
            aria-label={`Recap preview. ${recapText(recap)}`}
            className="w-full rounded-3xl border border-line shadow-lg"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="primary" onClick={download} disabled={!chosen.length}>
              <Download size={15} /> Download
            </Button>
            <Button onClick={copy} disabled={!chosen.length}>
              <Copy size={15} /> Copy text
            </Button>
            {'share' in navigator && (
              <Button onClick={share} disabled={!chosen.length}>
                <Share2 size={15} /> Share
              </Button>
            )}
          </div>
          <p role="status" className="mt-2 min-h-5 text-xs text-muted">{notice}</p>
        </div>
      </div>
    </div>
  )
}
