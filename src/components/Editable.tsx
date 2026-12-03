import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { Button } from './ui'

/** One line of text that can be corrected in place. */
export function Editable({ value, label, onSave }: { value: string; label: string; onSave: (value: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  if (draft === null) {
    return (
      <span className="group inline">
        {value}{' '}
        <button type="button" aria-label={`Correct ${label}`} onClick={() => setDraft(value)} className="align-middle text-muted hover:text-blue">
          <Pencil size={13} />
        </button>
      </span>
    )
  }
  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (draft.trim()) onSave(draft.trim())
        setDraft(null)
      }}
    >
      <input className="field" aria-label={label} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
      <Button small type="submit" variant="primary">Save</Button>
    </form>
  )
}
