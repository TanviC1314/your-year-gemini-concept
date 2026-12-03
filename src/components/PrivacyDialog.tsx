import { RotateCcw, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { PROFILES, useStore } from '../state/store'
import { Button, Modal } from './ui'

export function PrivacyDialog({ onClose }: { onClose: () => void }) {
  const { profile, state, removedItems, update, restoreAchievement, reset, switchProfile } = useStore()
  const [confirming, setConfirming] = useState(false)
  const sources = [
    { key: 'details' as const, title: 'Personal context', note: 'Background details given about you' },
    { key: 'conversations' as const, title: 'Conversations', note: 'Chat history (only the illustrative profile has any)' },
  ]

  return (
    <Modal title="Settings and data" onClose={onClose}>
      <label className="mb-4 block text-sm font-semibold">
        Demo profile
        <select className="field mt-1 font-normal" value={profile.id} onChange={(e) => switchProfile(e.target.value)}>
          {PROFILES.map((p) => (
            <option key={p.id} value={p.id}>{p.switcherLabel}</option>
          ))}
        </select>
      </label>
      <p className="rounded-2xl bg-panel p-3.5 text-sm">
        {profile.notice} This is a concept prototype: it is not connected to Gemini or a Google account, and your edits stay
        in this browser.
      </p>

      <h3 className="mt-5 text-sm font-semibold">What this reflection may use</h3>
      {sources.map((source) => (
        <label key={source.key} className="mt-2 flex items-center justify-between gap-3 rounded-2xl border border-line p-3.5">
          <span className="text-sm">
            {source.title}
            <span className="block text-xs text-muted">{source.note}</span>
          </span>
          <input
            type="checkbox"
            className="size-5"
            checked={state.sources[source.key]}
            onChange={() => update((s) => ({ sources: { ...s.sources, [source.key]: !s.sources[source.key] } }))}
          />
        </label>
      ))}
      <p className="mt-2 text-xs text-muted">
        Turning a source off hides what came only from it. Entries you added or corrected stay. Past chat replies and your
        roadmap are not rewritten.
      </p>

      <h3 className="mt-5 text-sm font-semibold">Removed entries</h3>
      {removedItems.length === 0 && <p className="mt-1 text-sm text-muted">Nothing removed.</p>}
      {removedItems.map((a) => (
        <div key={a.id} className="mt-2 flex items-center justify-between gap-3 text-sm">
          <span>{a.title}</span>
          <Button small onClick={() => restoreAchievement(a.id)}>
            <Undo2 size={14} /> Restore
          </Button>
        </div>
      ))}

      <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <Button variant="ghost" onClick={() => update(() => ({ chat: [] }))} disabled={!state.chat.length}>
          Clear chat
        </Button>
        <Button
          onClick={() => {
            if (!confirming) return setConfirming(true)
            reset()
            onClose()
          }}
        >
          <RotateCcw size={14} /> {confirming ? 'Confirm reset: edits will be lost' : 'Reset this profile'}
        </Button>
      </div>
    </Modal>
  )
}
