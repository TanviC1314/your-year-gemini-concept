import { SendHorizontal } from 'lucide-react'
import { useState } from 'react'
import { IconButton, Sparkle } from './ui'

export function Composer({ onSend, disabled }: { onSend: (text: string) => void; disabled?: boolean }) {
  const [text, setText] = useState('')
  return (
    <form
      className="flex items-center gap-3 rounded-full bg-panel py-2 pr-2 pl-5 focus-within:bg-panel-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (!text.trim() || disabled) return
        onSend(text.trim())
        setText('')
      }}
    >
      <Sparkle size={18} />
      <input
        className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-muted"
        placeholder="Ask about your year"
        aria-label="Ask about your year"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={300}
      />
      <IconButton type="submit" label="Send" disabled={!text.trim() || disabled} className="size-10">
        <SendHorizontal size={19} />
      </IconButton>
    </form>
  )
}
